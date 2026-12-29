# AI Workflow

I used AI to get a working first version quickly, then reviewed it against the assignment and improved the parts that mattered most for someone using the app for the first time.

## 1. AI tools used

- **ChatGPT** generated the first version of the project and packaged it as a zip file. This included the Node.js server, the browser editor, file-based storage, an API integration test, a Render deployment config and the initial documentation.
- **Cursor** was used after that to run the project locally, review it against the assignment requirements, redesign the interface, check the main flows in the browser and draft this note.

## 2. How AI accelerated development

- **A working baseline early.** ChatGPT produced the full create, edit, save and share flow in one pass, so I could start from a running app instead of an empty project.
- **Boilerplate and edge cases.** The generated backend already handled request validation, owner-only sharing, version checks for conflicting saves and atomic writes to the storage file.
- **A faster gap review.** Cursor compared the project with the assignment and flagged the missing deployment and video, the hard-to-read generated code and gaps in the documentation.
- **Quicker UI iteration.** Cursor implemented the redesigned interface and checked it in the browser at desktop and mobile widths.

## 3. What I changed or rejected

- **Replaced the generated interface.** The first UI worked but was plain and gave little guidance. I had it redesigned in Cursor with a welcome screen that explains the flow in three steps, a one-click user switcher, an unsaved-changes indicator and a sharing panel that shows who has access.
- **Removed confusing controls and messages.** The original share dropdown listed the current user as an option, and an empty title produced the vague error "Invalid title or content". The dropdown now offers only people who can be added, and the editor asks for a title before saving.
- **Made the import limits visible.** The original upload control named the supported file types but showed the 50 KB limit only after an error. The limit is now shown up front.
- **Reformatted the frontend code.** The generated JavaScript, HTML and CSS were packed onto a few long lines. They were rewritten into readable, separated sections.
- **Kept the backend as it was.** The generated API already met the core requirements, so I spent the remaining effort on usability and kept the same API and storage format.
- **Did not use the generated Render deployment.** The generated `render.yaml` targets Render's paid starter plan. I deployed the app on Railway instead.
- **Replaced the generated AI workflow note.** The original note was generic and did not say what had been changed or rejected.

## 4. How the application was tested

### Automated testing

`npm test` runs one Node.js integration test in `test/api.test.js`, and it passes. The test covers:

- Creating a document
- Denying access to a user the document has not been shared with
- Sharing the document and reading its formatted content as the other user
- Saving an edit as the shared user
- Rejecting a stale save with a conflict error
- Preventing a duplicate share

### Browser testing

The interface was checked in Cursor's browser against a local server with separate test data:

- Creating, renaming, formatting and saving a document
- Keeping documents and formatting after a page refresh
- Importing `.txt` and `.md` files and rejecting an unsupported file type
- Sharing as Alice, editing as Bob and seeing Bob's edit as Alice
- Showing errors for an empty title and for a conflicting save
- Reviewing the layout at desktop and mobile widths

### Deployment check

A basic check of the live Railway deployment confirmed that the app loads, the documents API responds for a demo user and requests without a user are rejected.

### Gaps in testing

The automated test uses in-memory storage, so the real file store was covered only by the browser checks. There is no automated browser test suite, and the deployment check did not cover whether live data survives a Railway restart. Adding both would be my next testing step.
