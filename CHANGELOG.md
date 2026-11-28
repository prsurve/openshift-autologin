# Release Notes

## v3.3.1 - Security & Stability Fixes

**Security:**
- 🔒 **XSS Hardening** - Escape all untrusted values (cluster names, usernames, passwords, and page-derived text) before rendering them into auto-login banners and the save-cluster form. Previously a value containing `"` or HTML could break out of an attribute and inject markup/handlers (#32)

**Bug Fixes:**
- 🐛 **Sandboxed Documents** - Guard `sessionStorage` access so the content script degrades gracefully instead of throwing a `SecurityError` on sandboxed pages (e.g. raw gist pages served without `allow-same-origin`) (#31)

**Internal:**
- ✅ **Test Suite** - Added Jest unit tests and a CI test workflow (#30), plus coverage for the new HTML-escaping helper
- ♻️ Minor content-script cleanup: shared `findFirst()` selector helper, removed a duplicate modal click handler, reset capture retry counter on re-entry

---

## v3.3.0 - Version Bumps & Tooling Upgrades

**Bug Fix:**
- 🐛 **Export Version Metadata** - Fixed stale hardcoded `version: '3.2.0'` in cluster export data; now reads dynamically from `chrome.runtime.getManifest().version`

**Tooling:**
- ⬆️ **ESLint 8 → 9** - Upgraded from deprecated ESLint 8.x to ESLint 9.x with flat config (`eslint.config.mjs`)
- ⬆️ **ecmaVersion 2021 → 2024** - Updated JavaScript parser target to ES2024
- 🗑️ Removed legacy `.eslintrc.json` in favor of new flat config format

---

## v3.2.2 - Cluster Name Detection Fix

**Bug Fix:**
- 🐛 **Cluster Name Detection** - "Save Cluster" modal now correctly extracts the actual cluster name from OpenShift console URLs instead of always showing "console-openshift-console"
  - Works with standard URLs (e.g., `apps.mycluster.example.com` → `mycluster`)
  - Works with nested/HCP URLs (e.g., `apps.hcp-cluster.apps.basedomain.example.com` → `hcp-cluster`)

---

## v3.2.1 - Kubeconfig Auto-Fetch & Management

**New Features:**
- 📥 **Kubeconfig Auto-Fetch** - Automatically downloads and saves kubeconfig files during Jenkins import
- 🔗 **Dual Kubeconfig Access** - Download kubeconfig locally OR open it directly in browser from external servers
- 💾 **Persistent Storage** - Kubeconfig files saved to Chrome storage for offline access
- 🎯 **Smart Path Detection** - Automatically detects Jenkins artifacts and external URLs (HTTP/HTTPS)
- ✅ **Content Validation** - Validates kubeconfig content before saving (checks for apiVersion/kind: Config)

**Export/Import:**
- Exports now include `kubeconfigUrl` for sharing cluster configs with kubeconfig access
- Imports preserve kubeconfig URLs from shared links and JSON files

**UI Enhancements:**
- 📥 Download button on cluster cards when kubeconfig content is available
- 🔗 Open URL button to view kubeconfig in browser from external servers
- Both buttons shown when both content and URL are available

**Technical:**
- Added HTTP protocol support to manifest host_permissions for external file servers
- CORS-free fetching via background service worker
- Hybrid storage approach with content validation
- Optional feature - gracefully degrades if kubeconfig not found

---

For full documentation, see [README.md](README.md)
