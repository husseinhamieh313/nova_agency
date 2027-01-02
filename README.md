#admin password = Hussein123
#team password = team123
#client password = client123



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
- **Admin Dashboard**: everything the public site shows, and everything about clients
  - On the site: portfolio (pictures, order, show/hide), services and prices, site details (contact, team, figures)
  - Clients: projects by stage, service requests, contact messages, people
- "View site" opens the public site while signed in. Admins get an edit shortcut on each page.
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
- **Frontend**: React 18, Tailwind CSS, GSAP, Lucide Icons
- **Backend**: Node.js, Express, MySQL2
- **Database**: MySQL (XAMPP compatible)

## Design

- Brand green `#3cf24a` is a surface for black type, like the logo. The scale lives in `frontend/tailwind.config.js`.
- Headlines use Anybody (its width axis drives the NOVA lettering), body text uses Instrument Sans. Both are self-hosted.
- Public pages animate with GSAP (`frontend/src/lib/gsap.js`). Every effect switches off for visitors who prefer reduced motion.
- Contact details, team, figures, portfolio, services and prices are edited in the dashboard. `frontend/src/data/site.js` and `services.js` hold what shows before anything is saved or when the API is down. Logo: `frontend/src/components/Logo.js`.
- Stock photos: `frontend/src/data/photos.js`, files and sources in `frontend/src/assets/photos`. Replace a file there to swap a photo.
- Objects in the hero, sign-in and closing sections: `frontend/src/assets/props`, used through `components/Prop.js`. They are rendered pictures, so nothing 3D runs in the browser.
- Sample projects are labelled as concepts with a switch on the project in the dashboard. A project without its own image gets a cover from `frontend/src/assets/covers` with the client's name on it.
- Service pictures: `frontend/src/assets/services`, a wide and a square crop for each service, used through `components/ServicePicture.js`. Replace a file there to swap a picture. Services added in the admin reuse the closest picture.
- Pictures uploaded in the dashboard are saved in `backend/uploads`. Back that folder up with the database, and keep it when moving the server.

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

The server adds new tables and columns to an existing database when it starts, so there is no need to run `init-db` again after an update (it erases everything).

### 2. Backend Setup
```bash
cd backend
npm install
# Create .env file (already provided)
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

## Default Login
- **Admin**: admin@nova.com / Hussein123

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
- GET /api/public/site - Get contact details, team and figures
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
- GET /api/admin/overview - Overview page; GET /api/admin/counts - numbers in the menu
- GET, POST /api/admin/portfolio, PUT, DELETE /api/admin/portfolio/:id, PUT /api/admin/portfolio/order
- GET, POST /api/admin/services, PUT, DELETE /api/admin/services/:id, PUT /api/admin/services/order
- GET, PUT /api/admin/site - Contact details, team and figures
- POST /api/admin/uploads - Upload a picture
- GET /api/admin/requests, PUT /api/admin/requests/:id, POST /api/admin/requests/:id/accept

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
JWT_SECRET=nova_super_secret_key_2024
JWT_EXPIRE=7d
```

## License
MIT
