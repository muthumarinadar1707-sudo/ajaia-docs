# Architecture and product decisions

A dependency-free browser client uses contenteditable and the browser formatting API for a fast, coherent editing slice. A Node HTTP API provides document CRUD-like operations, sharing, validation and access checks. JSON persistence uses atomic rename and serialized requests in a single process. This is deliberately not suitable for multiple server instances.

Documents contain an owner, explicit shared users, HTML content and a version number. Owners and shared users can edit; only owners can grant access. The dashboard distinguishes owned from shared. Version checks reject stale edits rather than silently overwriting them. A client-side allowlist removes unsafe HTML and attributes; the server treats stored content as opaque data and never renders it itself. Production would additionally validate and sanitize at the server boundary, use real identity, CSRF protections as appropriate, and a transactional database.

Prioritized create-edit-save-reopen and explicit sharing over real-time collaboration, comments and export. The browser formatting API is deprecated and should eventually be replaced by a maintained structured editor such as ProseMirror. File persistence avoids setup friction locally but requires a persistent volume in production.

Next 2–4 hours: deploy against persistent storage, add browser end-to-end tests, add server-side HTML sanitization and real authentication, then add autosave or version history.
