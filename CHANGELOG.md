# Release Notes

## v3.4.0 - Auto-Login Reliability, Security Hardening & Import Robustness

**Auto-Login Reliability:**
- 🐛 Fill login fields once they render instead of assuming they exist — fixes intermittent "autologin did nothing" on slow-rendering OAuth pages (#34)
- 🐛 Re-check saved clusters when a prior "Cluster Not Found" block flag is set, so adding credentials and reloading works without a fresh tab (#34)
- 🔒 Prevent wrong-cluster credential autofill on shared OAuth servers — `redirect_uri` is now authoritative over a stale per-origin source (#35)
- 🐛 Stop auto-login flapping: re-enable only after a confirmed console return, not on every manual submit (#35)
- 🐛 Popup login no longer leaves the button stuck on "Logging in…"; all auth-failure reasons are caught (#36)
- 🐛 Detect SSL certificate interstitials on https URLs so self-signed clusters show the "Proceed" guidance instead of hanging; guard against double-submit; exact-hostname success matching (#38)

**Security:**
- 🔒 **Encrypted share links** - Password-bearing share links are now encrypted with a user-supplied passphrase (AES-GCM + PBKDF2) instead of reversible base64, and the "include password" option defaults **off** (#37)
- 🔒 **Per-host cookie clearing** - Clearing a cluster's cookies no longer wipes the entire registrable domain (which logged you out of sibling clusters and unrelated sites); adds the `cookies` permission (#37)
- 🔒 **No secret logging** - Jenkins import no longer dumps passwords/tokens to the console; debug output is gated and redacted (#37)
- 🔒 **`corsFetch` hardening** - Background proxy validates the sender and URL scheme and times out; the popup side can no longer hang on a torn-down worker (#37)
- 🔒 Open only http(s) kubeconfig URLs; clear copied passwords/links from the clipboard after a delay (#37)

**Bug Fixes:**
- 🐛 **Robust imports** - YAML keeps interior quotes in passwords, accepts list items regardless of key order, and strips inline comments; single-object JSON imports correctly; `.env` supports more credential aliases; UTF-8 BOM handled; re-import refreshes stale credentials (#40)
- 🐛 **Correct cluster targeting** - Group drag-reorder re-renders so later edit/delete/login act on the right cluster; pin/delete/move/edit re-read storage and match by identity to avoid lost updates; drag off-by-one and a cross-group drop bug fixed (#41)
- 🐛 `escapeHtml` no longer throws on missing fields, which previously aborted whole renders, the credentials modal, and the import preview (#37)
- 🐛 Add-form autosave no longer persists the password in plaintext (#37)

**Internal:**
- ✅ Test suite expanded 113 → 136 (share encryption, host matching, parser regressions, cluster-identity lookup)

---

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
