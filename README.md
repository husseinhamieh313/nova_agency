# NOVA Agency - Full Stack Digital Agency Platform

A complete, production-ready digital agency website with React frontend, Node.js backend, and MySQL database (XAMPP compatible).

## Features

### Public Website
- Modern, responsive design with animations
- Hero section with stats
- Services showcase (Social Media, Content Creation, Digital Marketing, Web Development, Brand Strategy, Photography)
- Portfolio gallery
- Contact form with functional messaging
- About page with team info

### Role-Based Dashboards
- **Admin Dashboard**: Full control - manage users, projects, messages, view stats
- **Team Member Dashboard**: Only sees assigned projects and clients, can update progress, send/receive messages
- **Client Dashboard**: Views own projects, service requests, progress tracking, messaging with team

### Key Functionalities
- Functional contact form (messages appear in admin dashboard)
- Real-time project comments between clients and team members
- Admin can create projects and assign to team members
- Team members can only access their assigned projects
- Clients can request services and track progress
- Secure JWT authentication
- Proper logout redirect to homepage

## Tech Stack
- **Frontend**: React 18, Tailwind CSS, Framer Motion, Lucide Icons
- **Backend**: Node.js, Express, MySQL2
- **Database**: MySQL (XAMPP compatible)

## Setup Instructions

### 1. Database Setup (XAMPP)
1. Start XAMPP and ensure MySQL is running
2. Open phpMyAdmin (http://localhost/phpmyadmin)
3. Create database `nova_agency` or run the init script:
```bash
cd backend
npm install
npm run init-db
```

### 2. Backend Setup
```bash
cd backend
npm install
# Copy .env.example to .env and set JWT_SECRET (the file explains how)
npm start
# Server runs on http://localhost:5001

```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
# App runs on http://localhost:3002
```

## Admin Login
- The admin email is `admin@nova.com`. There is no default password: `npm run init-db` prints a new random one.
- To change it later, run `npm run set-admin-password` in `backend`. To choose the password yourself, set `ADMIN_PASSWORD` in `backend/.env` first.
- If you import `database/nova_schema.sql` instead of running `init-db`, run `npm run set-admin-password` before the first sign-in.

## API Endpoints

### Auth
- POST /api/auth/register - Register new user
- POST /api/auth/login - Login
- GET /api/auth/me - Get current user
- PUT /api/auth/profile - Update profile

### Public
- GET /api/public/services - Get all services
- GET /api/public/services/:slug - Get service detail
- GET /api/public/portfolio - Get portfolio
- POST /api/public/contact - Submit contact form

### Admin (requires admin role)
- GET /api/admin/users - Get all users
- POST /api/admin/users - Create user
- PUT /api/admin/users/:id - Update user
- DELETE /api/admin/users/:id - Delete user
- GET /api/admin/projects - Get all projects
- POST /api/admin/projects - Create project
- PUT /api/admin/projects/:id - Update project
- DELETE /api/admin/projects/:id - Delete project
- GET /api/admin/messages - Get contact messages
- PUT /api/admin/messages/:id - Update message status
- DELETE /api/admin/messages/:id - Delete message
- GET /api/admin/stats - Get dashboard stats

### Team Member (requires team_member role)
- GET /api/team/dashboard - Get assigned projects & clients
- GET /api/team/projects/:id - Get project details
- PUT /api/team/projects/:id/progress - Update progress
- POST /api/team/projects/:id/comments - Send comment to client

### Client (requires client role)
- GET /api/client/dashboard - Get own projects & requests
- GET /api/client/projects/:id - Get project details
- POST /api/client/projects/:id/comments - Send comment to team
- POST /api/client/service-requests - Request a service

## Project Structure
```
nova-agency/
├── backend/
│   ├── config/
│   │   └── db.js              # Database connection
│   ├── middleware/
│   │   └── auth.js            # JWT auth middleware
│   ├── routes/
│   │   ├── auth.js            # Auth routes
│   │   ├── admin.js           # Admin routes
│   │   ├── team.js            # Team member routes
│   │   ├── client.js          # Client routes
│   │   └── public.js          # Public routes
│   ├── scripts/
│   │   └── init-db.js         # Database initialization
│   ├── server.js              # Main server file
│   └── .env                   # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.js      # Navbar + Footer
│   │   ├── context/
│   │   │   └── AuthContext.js # Auth state management
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Services.js
│   │   │   ├── ServiceDetail.js
│   │   │   ├── Portfolio.js
│   │   │   ├── About.js
│   │   │   ├── Contact.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── admin/
│   │   │   │   ├── Dashboard.js
│   │   │   │   ├── Users.js
│   │   │   │   ├── Projects.js
│   │   │   │   └── Messages.js
│   │   │   ├── team/
│   │   │   │   ├── Dashboard.js
│   │   │   │   ├── Projects.js
│   │   │   │   └── Messages.js
│   │   │   └── client/
│   │   │       ├── Dashboard.js
│   │   │       ├── Projects.js
│   │   │       ├── Services.js
│   │   │       └── Messages.js
│   │   ├── App.js             # Router setup
│   │   └── index.js           # Entry point
│   └── package.json
└── database/
    └── nova_schema.sql        # Database schema
```

## Environment Variables
```
PORT=5001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=nova_agency
JWT_SECRET=            # make your own, see backend/.env.example
JWT_EXPIRE=7d
```

## License
MIT
