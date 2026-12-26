# CampusFix – Campus Complaint Management System

A MERN-stack web application where students report campus problems (Wi-Fi, hostel, classrooms, electricity, water supply and cleanliness), and administrators track and resolve them.

> Built for the Frigga Cloud Labs Technical Assessment.

## Problem Statement

On most campuses, complaints are passed on through WhatsApp messages, paper forms or verbal requests. They often get lost, nobody knows who is handling them, and students never receive updates.

CampusFix provides a centralized complaint management system where every complaint has a unique record, status, priority and administrator remark. Students can track their complaints, while administrators can manage and resolve issues efficiently.

## Features

### Students
- Register and log in using JWT authentication.
- Create, edit and delete complaints.
- Edit and delete complaints only while their status is Pending.
- Select category, priority and location.
- Search and filter complaints by status.
- View complaint progress and administrator remarks.
- Navigate complaints using pagination.

### Administrators
- Dashboard displaying complaint statistics.
- View all complaints submitted by students.
- Filter complaints by status, category and priority.
- Search complaints and navigate using pagination.
- Update complaint status: Pending, In Progress, Resolved or Rejected.
- Add remarks for students.
- Delete complaints.

### General
- Role-based access control.
- Client-side and server-side input validation.
- Centralized error handling.
- MongoDB database integration.
- Automated API testing.

## Tech Stack

| Layer | Technology |
|---|---|
| Database | MongoDB Atlas, Mongoose |
| Backend | Node.js, Express.js |
| Authentication | JWT, bcryptjs |
| Validation | express-validator |
| Frontend | React 18, Vite |
| Routing | React Router |
| API Communication | Axios |
| Styling | Tailwind CSS |
| Testing | Jest, Supertest, mongodb-memory-server |
| Development Tool | CodeZero VS Code Extension |

## Application Architecture

```text
campusfix/
│
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   └── Axios configuration
│   │   ├── context/
│   │   │   └── AuthContext
│   │   ├── components/
│   │   │   ├── Navbar
│   │   │   ├── Modal
│   │   │   ├── ComplaintForm
│   │   │   ├── StatusBadge
│   │   │   ├── Pagination
│   │   │   └── ProtectedRoute
│   │   └── pages/
│   │       ├── Login
│   │       ├── Register
│   │       ├── StudentDashboard
│   │       └── AdminDashboard
│
├── server/
│   ├── server.js
│   ├── tests/
│   │   └── api.test.js
│   └── src/
│       ├── app.js
│       ├── config/
│       ├── models/
│       │   ├── User.js
│       │   └── Complaint.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   └── complaintRoutes.js
│       ├── controllers/
│       │   ├── authController.js
│       │   └── complaintController.js
│       ├── middleware/
│       │   ├── auth.js
│       │   ├── validate.js
│       │   └── error.js
│       └── utils/
│           └── asyncHandler.js
│
├── docs/
│   └── screenshots/
│       ├── login.png
│       ├── student-dashboard.png
│       └── new-complaint.png
│
└── README.md
```

### Request Flow

React frontend → Axios → Express API → Validation Middleware → Authentication Middleware → Controller → Mongoose → MongoDB → JSON Response.

Errors are passed to centralized error-handling middleware.

### Key Design Decisions

1. Public registration always creates a student account. Admin accounts are created using a seed script.
2. Students can access only their own complaints.
3. Passwords are hashed using bcrypt before being stored in MongoDB.
4. JWT authentication protects private API endpoints.
5. Students can edit or delete complaints only while they are Pending.
6. Only administrators can update complaint statuses.

## API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register student |
| POST | `/api/auth/login` | Public | User login |
| GET | `/api/auth/me` | Logged in | Get current user |
| POST | `/api/complaints` | Logged in | Create complaint |
| GET | `/api/complaints` | Logged in | List complaints |
| GET | `/api/complaints/stats` | Admin | Dashboard statistics |
| GET | `/api/complaints/:id` | Owner/Admin | View complaint |
| PUT | `/api/complaints/:id` | Owner | Edit pending complaint |
| PATCH | `/api/complaints/:id/status` | Admin | Update complaint status |
| DELETE | `/api/complaints/:id` | Owner/Admin | Delete complaint |

## Installation and Running

### Prerequisites

- Node.js 18 or higher.
- MongoDB Atlas account or local MongoDB.
- Git.
- VS Code.

### 1. Clone the Repository

```bash
git clone <YOUR-GITHUB-REPOSITORY-URL>
cd campusfix
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run seed
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

If required, configure the frontend API URL in `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Restart the Vite development server after changing environment variables.

### Demo Credentials

**Admin Account**

- Email: admin@campusfix.com
- Password: admin123

**Student Account**

- Email: student@campusfix.com
- Password: student123

The student account and sample complaints are created using the demo data seed script.

These credentials are for local demonstration only.

## Screenshots

### Login Page and Student Dashboard

| Login Page | Student Dashboard |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Student Dashboard](docs/screenshots/student-dashboard.png) |

### New Complaint Form

![New Complaint Form](docs/screenshots/new-complaint.png)

## Testing

The application includes automated API tests using Jest and Supertest.

The test suite covers:

- Student registration.
- User login.
- Duplicate email validation.
- Invalid input handling.
- Role-based access control.
- Complaint creation.
- Complaint ownership.
- Pending complaint restrictions.
- Administrator status updates.
- Dashboard statistics.
- Invalid IDs and unknown routes.

### Run Tests

```bash
cd server
npm test
```

The tests use an in-memory MongoDB database through mongodb-memory-server.

A separate test database should be used if running tests against MongoDB Atlas. Never use the application's main database for destructive test runs.

### Manual Testing

The following workflows were tested during development:

1. Registered a student and logged in successfully.
2. Created complaints using different categories and priorities.
3. Viewed and filtered complaints on the student dashboard.
4. Tested editing and deleting pending complaints.
5. Logged in as administrator and viewed complaint statistics.
6. Updated complaint statuses and added administrator remarks.
7. Checked that students could view complaint updates.
8. Tested login and backend connectivity during development.

### Bugs and Issues Encountered

- **Backend connectivity:** Encountered Network Error during frontend login. Investigated backend availability and frontend API configuration, then restarted the backend and frontend services.
- **API configuration:** Updated the frontend API configuration to communicate with the backend directly.
- **Environment configuration:** Configured MongoDB Atlas connection details and environment variables to establish database connectivity.

## Known Limitations

- Complaints do not currently support file or image attachments.
- Email and push notifications are not implemented.
- JWT tokens are stored in localStorage, which can expose them to XSS attacks.
- Password reset and email verification are not implemented.
- No frontend component testing is currently included.
- The application has a single administrator role.
- Demo credentials are intended only for development and demonstration.

## Code0 Usage Experience

The CodeZero VS Code extension was used during development to understand the application architecture, review backend implementation and analyse testing coverage.

### Activity 1: Understanding Authentication and JWT Implementation

- **What I asked Code0:** Explain how login and JWT authentication work in the CampusFix project and identify the files involved.
- **How it helped:** Identified the authentication controller, authentication routes, User model, JWT middleware and frontend authentication context.
- **What I verified independently:** Reviewed the authentication implementation and its responsibilities, including password hashing, token generation and protected routes.
- **Final outcome:** Developed a clearer understanding of the complete authentication flow and role-based access control.

### Activity 2: Complaint Controller Code Review

- **What I asked Code0:** Review `complaintController.js` for bugs, security vulnerabilities, missing validations and edge cases. Suggest three improvements without modifying files.
- **How it helped:** Highlighted potential issues involving pagination, location validation, complaint ownership, database race conditions and unrestricted status transitions.
- **What I verified independently:** Compared the suggested findings with the complaint routes, Mongoose model and centralized error-handling implementation.
- **Final outcome:** Identified potential improvements in input validation, access control and database operation safety. The review was performed without automatically modifying the code.

### Activity 3: Automated Test Coverage Analysis

- **What I asked Code0:** Analyse the existing CampusFix API test coverage and suggest five additional test cases with expected results.
- **How it helped:** Identified potential testing gaps involving invalid JWTs, deleted user accounts, complaint ownership, pagination boundaries and complaint lifecycle restrictions.
- **What I verified independently:** Reviewed the existing `server/tests/api.test.js` suite and compared the suggested scenarios with the implemented authentication and complaint APIs.
- **Final outcome:** Identified five additional test scenarios that could improve application reliability, security and edge-case coverage. No existing files were modified during the analysis.

### Overall Experience

CodeZero helped me understand the relationship between different modules of my MERN application and identify areas that could be improved.

I used its suggestions as development guidance rather than accepting every recommendation automatically. I also reviewed the relevant application files to understand the implementation and evaluate the suggested improvements.

## Author

**Aashi Singh**

B.Tech – Information Technology

Manipal University Jaipur

GitHub: <YOUR-GITHUB-PROFILE-LINK>

LinkedIn: <YOUR-LINKEDIN-PROFILE-LINK>