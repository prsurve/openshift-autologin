// background.js — service worker

chrome.runtime.onInstalled.addListener((details) => {
  // Set default settings on install
  chrome.storage.local.get('settings', ({ settings }) => {
    if (!settings) {
      chrome.storage.local.set({
        settings: {
          autoLogin: true,      // Auto-login enabled by default
          confirm:   false,     // No confirmation banner - login immediately
          newTab:    true,      // Open cluster in new tab
          popupSize: 'normal'   // Default popup size
        }
      });
    }
  });

  // Run migration on update
  if (details.reason === 'update') {
    migrateToV24();
  }

  console.log('OpenShift Auto-Login installed.');
});

// ════════════════════════════════════════════════════════
// MIGRATION LOGIC FOR v2.4.0
// ════════════════════════════════════════════════════════

function migrateToV24() {
  console.log('[Migration] Starting v2.4.0 migration...');

  chrome.storage.local.get('clusters', ({ clusters = [] }) => {
    let migrated = false;

    const updatedClusters = clusters.map(cluster => {
      // Add type field if missing (default to openshift for backward compatibility)
      if (!cluster.type) {
        cluster.type = 'openshift';
        migrated = true;
      }
      return cluster;
    });

    if (migrated) {
      chrome.storage.local.set({ clusters: updatedClusters }, () => {
        console.log(`[Migration] ✅ Migrated ${updatedClusters.length} clusters to v2.4.0 schema (added type field)`);
      });
    } else {
      console.log('[Migration] No migration needed - all clusters already have type field');
    }
  });
}

// ════════════════════════════════════════════════════════
// CORS-FREE FETCH
// Background service workers bypass CORS due to host_permissions
// ════════════════════════════════════════════════════════

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'corsFetch') {
    // Only accept calls originating from this extension's own pages/content
    // scripts — never treat the worker as a general-purpose proxy.
    if (!sender || sender.id !== chrome.runtime.id) {
      sendResponse({ ok: false, error: 'Unauthorized sender' });
      return false;
    }

    const { url, options } = request;

    // Restrict to http(s) URLs. Blocks file:, data:, chrome:, etc. being
    // fetched with the extension's host permissions.
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      sendResponse({ ok: false, error: 'Invalid URL' });
      return false;
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      sendResponse({ ok: false, error: `Blocked URL scheme: ${parsed.protocol}` });
      return false;
    }

    console.log(`[Background] CORS-free fetch: ${parsed.origin}${parsed.pathname}`);

    // Abort the fetch if it hangs, so the caller's promise can't wait forever.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);

    fetch(url, { ...options, signal: controller.signal })
      .then(async response => {
        clearTimeout(timer);
        // Read the response body
        const text = await response.text();

        // Send back response details
        sendResponse({
          ok: response.ok,
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          text: text
        });
      })
      .catch(error => {
        clearTimeout(timer);
        console.error(`[Background] Fetch error for ${parsed.origin}:`, error);
        sendResponse({
          ok: false,
          error: error.message
        });
      });

    // Return true to indicate we'll call sendResponse asynchronously
    return true;
  }
});
