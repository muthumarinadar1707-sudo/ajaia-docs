# Ajaia Docs
Lightweight shared document editor. Requires Node.js 20+. No external dependencies.

## Local setup
```sh
npm start
```
Open http://localhost:3000. Storage is created automatically at `data/store.json`.
```sh
npm test
```
## Reviewer walkthrough
1. Select Alice in the "Viewing as" switcher, create a document, type text, select it and apply bold or a heading. Save (or press Ctrl+S).
2. Import a .txt or .md file from the sidebar by clicking or dropping a file. Markdown is imported as literal plain text, not rendered. Maximum 50 KB.
3. Open the document as Alice and grant Bob edit access in the Sharing panel. Switch to bob and open it from Shared with me. Edit and save.
4. Switch back to alice and refresh to verify persistence.
5. Two open copies use optimistic version checking; a stale save returns a conflict. Copy unsaved text before reloading.

## Deployment
Deploy to any Node host with persistent writable storage. `render.yaml` provides a Render Blueprint example, but its persistent disk plan may require payment. ## Live Deployment

The application is deployed on Railway.

Live URL: https://ajaia-docs-production-86191af5.up.railway.app/

The live application allows reviewers to test the document editor and sharing workflow using the demo users. For a free deployment, replace file storage with a free-tier persistent database and configure the host accordingly; ephemeral filesystems do not satisfy persistence. Set `PORT` and `DATA_FILE` as needed.

## Limitations
Demo user selection is impersonation, not authentication. Shared users can edit, only owners can grant access. No real-time synchronization, autosave, revocation, or production authentication. Formatting is stored as sanitized HTML. Supported formatting tags are explicitly allowlisted; pasted content is plain text.
