
# LearnHub - E-Learning Management System

LearnHub is a full-stack E-Learning Management System built using the MERN stack. It provides separate dashboards for administrators and students, allowing administrators to manage courses and assessments while students can enroll in courses and take online tests.

## Features

### Admin
- Admin authentication and dashboard
- Create, update, and delete courses
- Activate and deactivate courses
- View enrolled students
- Create and manage tests and questions
- View student test submissions and results
- Dashboard with student, course, test, and submission statistics

### Student
- Student registration and login
- Browse available courses
- Enroll in courses
- View enrolled courses
- Take timed online assessments
- Automatic test evaluation
- View test results and attempt history

## Technology Stack

**Frontend**
- React.js
- Vite
- React Router
- Axios
- CSS
- Lucide React
- Framer Motion

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs

## Project Structure

```text
LearnHub/
│
├── client/          # React frontend
│
├── server/          # Node.js and Express backend
│
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Rajesh-02/Learnhub.git
cd Learnhub
```

### 2. Setup Backend

```bash
cd server
npm install
```

Configure your `server/.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the frontend URL displayed by Vite in your browser.

## Authentication and Security

- JWT-based authentication
- Password hashing using bcryptjs
- Role-based access control for Admin and Student
- Protected API routes
- Backend-side test evaluation
- Prevention of duplicate test submissions
- Access restrictions for course-enrolled students

## Author

**Rajesh Kumar M**

Full Stack Developer

GitHub: [Rajesh-02](https://github.com/Rajesh-02)
