# Ajaia Docs – AI-Native Full Stack Developer Assignment

## Live Product URL

https://ajaia-docs-production-86191af5.up.railway.app

## GitHub Repository

https://github.com/muthumarinadar1707-sudo/ajaia-docs

## Walk through video URL

https://drive.google.com/file/d/13Eu1E28HYKcp4ULOrI2DFS0vI-HWnQ-J/view?usp=sharing

## Google Drive Submission Folder

https://drive.google.com/drive/folders/17hozSV4Yy5o1e91PW-CQocEKZOypMvcb?usp=sharing

## Project Overview

Ajaia Docs is a lightweight collaborative document editor inspired by Google Docs. It focuses on document creation, rich-text editing, file importing, sharing and persistent storage.

## Technology Stack

- Frontend: HTML, CSS and JavaScript
- Backend: Node.js
- Storage: File-based persistent storage
- Version control: GitHub
- Deployment: Railway

## Implemented Features

- Document creation and renaming
- Rich-text editing with bold, italic, underline, headings and lists
- Document saving and reopening
- Text and Markdown file importing
- Document sharing between Alice and Bob demo accounts
- Separate owned and shared document sections
- Basic validation and error handling
- Automated backend integration testing

## Setup Instructions

```bash
npm start
```

Run automated tests:

```bash
npm test
```

Open `http://localhost:3000` to access the application locally.

## Architecture and Scope Decisions

The frontend and backend are served through a single Node.js application, simplifying deployment. File-based storage was chosen to keep the implementation lightweight and avoid external database dependencies.

## AI Workflow

I used ChatGPT to accelerate implementation, generate initial code, prepare documentation and identify edge cases. The implementation was reviewed and the core backend functionality was verified using automated integration testing.

## Limitations and Future Improvements

The application uses simulated users instead of production authentication. Real-time collaboration, autosave and version history were intentionally excluded.

With additional development time, I would prioritize secure authentication, real-time editing and improved concurrent update handling.

## Submission Contents

- Source code
- README.md
- ARCHITECTURE.md
- AI_WORKFLOW.md
- SUBMISSION.md
- Walkthrough video
- Live deployment URL