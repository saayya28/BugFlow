
# BugFlow – Software Bug Tracking System

BugFlow is a full-stack MERN application for reporting, managing, prioritizing, assigning and resolving software bugs.

Developed for the Software Developer Intern technical assessment at Frigga Cloud Labs.

**Developer: Saaya Saleesh**

## Features

- Create, view, edit and delete bugs.
- Assign bugs to developers.
- Severity classification: Critical, High, Medium and Low.
- Status tracking: Open, In Progress, Testing and Resolved.
- Kanban-style bug board.
- Search, filter and sort bugs.
- Interactive dashboard and severity charts.
- Resolution progress tracking.
- Frontend and backend validation.
- MongoDB database persistence.
- Automated API integration testing.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| API Communication | Axios |
| Data Visualization | Recharts |
| Icons | Lucide React |
| Build Tool | Webpack, Babel |
| Code Quality | ESLint |
| Testing | Node.js Test Runner |
| Version Control | Git, GitHub |
| AI Tool | CodeZero VS Code Extension |

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B -->|Axios / HTTP Requests| C[Express REST API]
    C --> D[Routes]
    D --> E[Controllers]
    E --> F[Mongoose Model]
    F --> G[(MongoDB Atlas)]
```

The application follows a modular architecture that separates presentation, request handling, business logic and database operations.

## Project Structure

```text
BugFlow/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── webpack.config.cjs
│   └── package.json
├── docs/
│   └── screenshots/
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- Git
- MongoDB Atlas or a local MongoDB instance

Developed and tested on Windows using Node.js v26.15.1.

### Clone the Repository

```bash
git clone https://github.com/saayya28/BugFlow.git
cd BugFlow
```

### Backend Setup

```bash
cd backend
npm ci
```

Create a `.env` file using `.env.example` as a template.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Configure your own MongoDB credentials and database network access.

Start the backend:

```bash
npm run dev
```

Backend: http://localhost:5000

Health check: http://localhost:5000/api/health

### Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm ci
npm run dev -- --port 5174
```

Open http://localhost:5174 in your browser.

Both servers must be running. A newly configured database will initially contain no bugs.

## Database Schema

| Field | Type | Description |
|---|---|---|
| title | String | Required bug title |
| description | String | Required bug description |
| project | String | Required project name |
| severity | String | Critical, High, Medium or Low |
| status | String | Open, In Progress, Testing or Resolved |
| reportedBy | String | Required reporter name |
| assignedTo | String | Assigned developer |
| stepsToReproduce | String | Bug reproduction instructions |
| createdAt | Date | Creation timestamp |
| updatedAt | Date | Last update timestamp |

## REST API Endpoints

Base URL: http://localhost:5000/api

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Check API health |
| GET | /bugs | Retrieve all bugs |
| GET | /bugs/:id | Retrieve a specific bug |
| POST | /bugs | Create a bug |
| PUT | /bugs/:id | Update a bug |
| PATCH | /bugs/:id | Partially update a bug |
| DELETE | /bugs/:id | Delete a bug |

### Filtering and Searching

The API supports status, severity, project, search and sort query parameters.

Example:

```text
GET /api/bugs?severity=High&status=Open&sort=desc
```

### Example Bug

```json
{
  "title": "Login button not responding",
  "description": "Users cannot log in after entering valid credentials.",
  "project": "E-Commerce App",
  "severity": "Critical",
  "status": "Open",
  "reportedBy": "Saaya",
  "assignedTo": "Developer A",
  "stepsToReproduce": "Open the login page and click Login."
}
```

## Application Screenshots

The screenshots contain fictional demonstration data.

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### All Bugs

![All Bugs](docs/screenshots/all-bugs.png)

### Bug Board

![Bug Board](docs/screenshots/bug-board.png)

### Report Bug

![Report Bug](docs/screenshots/report-bug.png)

## Testing

The application uses Node.js's built-in test runner for automated API integration testing.

With the backend server running, execute:

```bash
cd backend
npm test
```

| Test Case | Result |
|---|---|
| API health check | Passed |
| Create valid bug | Passed |
| Reject incomplete bug data | Passed |
| Retrieve all bugs | Passed |
| Retrieve bug by ID | Passed |
| Update bug status | Passed |
| Filter by severity and status | Passed |
| Handle invalid and nonexistent IDs | Passed |
| Delete temporary bug | Passed |
| Verify deletion | Passed |

### Test Summary

- Individual test cases: 10
- Total reported tests including parent test: 11
- Passed: 11
- Failed: 0
- Skipped: 0
- Execution time: approximately 1.1 seconds in the recorded run

![Automated Test Results](docs/screenshots/tests.png)

The test suite creates uniquely identified temporary records and attempts to clean them up after execution. Existing demonstration records were preserved in the verified run.

Manual testing also covered CRUD operations, search, filtering, status changes, dashboard calculations and data persistence after browser refresh.

## Code Quality and Build

```bash
cd frontend
npm run lint
npm run build
```

The production build completed successfully with Webpack performance warnings related to bundle size. Further bundle optimization is a future improvement.

## AI-Assisted Development with CodeZero

The CodeZero VS Code extension was used with the Codex provider during development, alongside additional ChatGPT-assisted implementation and troubleshooting.

| Activity | AI Contribution | Review and Verification |
|---|---|---|
| Architecture planning | Suggested a modular MERN architecture | Simplified the architecture for the MVP |
| Database schema | Proposed Mongoose fields and validation rules | Replaced unnecessary ObjectId references and tested schema validation |
| Backend development | Suggested REST controllers and routes | Reviewed input handling, CRUD operations, filters and HTTP response codes |
| Frontend development | Suggested reusable React form components | Corrected null handling and verified form behavior |
| Automated testing | Designed API integration tests | Improved assertions, timeouts and cleanup; executed tests successfully |

CodeZero suggestions were manually incorporated because the workspace was read-only. Generated code was reviewed, adapted and tested rather than accepted without verification.

## Security Considerations

- Database credentials are stored in environment variables.
- Sensitive files are excluded from version control.
- The example environment file contains placeholders only.
- Backend validation checks required fields and permitted values.
- API requests use an editable-field allowlist.
- Invalid MongoDB IDs and unexpected server errors are handled.

## Known Limitations and Future Improvements

- Authentication and role-based access control are not implemented.
- Developer assignments and projects use string fields.
- The Kanban-style board uses status controls instead of drag-and-drop.
- Pagination could improve scalability.
- Production bundle optimization is required for better performance.
- Automated browser tests and continuous integration can be added.
- Comments, notifications and activity history are future enhancements.

This application is a local-development MVP and should not be exposed as a public production service without authentication and additional security controls.

## Author

**Saaya Saleesh**

Software Developer Intern Technical Assessment — Frigga Cloud Labs.
