# Business Management System

A complete business management web application with admin and employee dashboards, customer tracking, commission calculations, and task management.

## Features

✅ **Authentication System**
- Employee sign-up (awaits admin approval)
- Admin login with email/password
- JWT-based session management
- Password hashing with bcryptjs

✅ **Admin Features**
- Dashboard with KPIs (employees, customers, revenue, commissions)
- Approve/reject employee sign-ups
- Approve/reject customer submissions
- View all employees and their performance
- Manage services and prices
- View service breakdown and top performers

✅ **Employee Features**
- Personal dashboard with stats
- Add customers with multiple fields
- View all added customers and their status
- Track earned commissions
- View assigned tasks
- Update profile

✅ **Commission System**
- Automatic calculation on customer approval
- Logo Design → 10% commission
- Website Design → 10% commission
- Video Editing → 5% commission
- Real-time balance updates

✅ **Database**
- SQLite for development
- Sequelize ORM
- Easy migration to PostgreSQL

## Tech Stack

- **Backend:** Node.js, Express.js, Sequelize
- **Frontend:** React, Vite, Tailwind CSS
- **Database:** SQLite (development), PostgreSQL (production)
- **Authentication:** JWT, bcryptjs
- **Charts:** Chart.js

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend folder:
```bash
cd backend
npm install
```

2. Create `.env` file from example:
```bash
copy .env.example .env
```

3. Update `.env` with your settings (default values work for local development):
```
NODE_ENV=development
PORT=5000
DATABASE_URL=sqlite://./database.db
JWT_SECRET=your_super_secret_jwt_key_change_this
CORS_ORIGIN=http://localhost:5173
```

4. Sync database and seed initial data:
```bash
npm start
```

This will automatically:
- Create the SQLite database
- Sync all models
- Create services (Logo Design, Website Design, Video Editing)
- Create two admin accounts:
  - **Joseph** - joseph@company.com / Joseph123!
  - **Mark** - mark@company.com / Mark123!

5. Backend runs on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend folder:
```bash
cd frontend
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Frontend runs on `http://localhost:5173`

## Running Both Services

### Option 1: Two Terminal Windows

Terminal 1 (Backend):
```bash
cd backend
npm start
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

### Option 2: Concurrently (from root if package.json added)

You can modify the root `package.json` to run both:
```bash
npm start
```

## Default Credentials

**Admin Accounts:**
- Email: `joseph@company.com` | Password: `Joseph123!`
- Email: `mark@company.com` | Password: `Mark123!`

**Employee Signup:**
- Visit `/signup` page
- Fill in details
- Wait for admin approval before using the app

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Employee registration
- `POST /api/auth/login` - Login

### Admin Routes
- `GET /api/admin/employees` - List all employees
- `GET /api/admin/pending-approvals` - Pending employee approvals
- `POST /api/admin/approve-employee/:id` - Approve employee
- `POST /api/admin/reject-employee/:id` - Reject employee
- `GET /api/admin/pending-customers` - Pending customer approvals
- `POST /api/admin/approve-customer/:id` - Approve customer
- `POST /api/admin/reject-customer/:id` - Reject customer
- `GET /api/admin/services` - List services
- `PUT /api/admin/services/:id` - Update service
- `GET /api/admin/dashboard-stats` - Dashboard statistics
- `POST /api/admin/announcements` - Create announcement

### Employee Routes
- `GET /api/employee/profile` - Get user profile
- `PUT /api/employee/profile` - Update profile
- `POST /api/employee/customers` - Add customer
- `GET /api/employee/customers` - Get my customers
- `GET /api/employee/commissions` - Get my commissions
- `GET /api/employee/tasks` - Get my tasks
- `POST /api/employee/tasks/:id/complete` - Complete task
- `GET /api/employee/dashboard-stats` - Dashboard stats

## Database Switching (SQLite to PostgreSQL)

### To use PostgreSQL in production:

1. Install PostgreSQL driver:
```bash
npm install pg
```

2. Update `.env`:
```
NODE_ENV=production
DB_DIALECT=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_NAME=business_manager
```

3. Run migrations:
```bash
npm run migrate
npm run seed
```

## Project Structure

```
mainwebsite/
├── backend/
│   ├── src/
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── controllers/     # Route handlers
│   │   ├── middleware/      # Auth middleware
│   │   ├── utils/           # Helper functions
│   │   ├── config/          # Configuration
│   │   └── server.js        # Main server file
│   ├── migrations/          # Database migrations
│   ├── seeders/             # Database seeders
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/      # React components
    │   ├── pages/           # Page components
    │   ├── utils/           # Utilities (API, auth)
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

## Features Roadmap

- [ ] Email notifications
- [ ] File upload for contracts
- [ ] Advanced reporting (CSV/PDF export)
- [ ] Real-time notifications (Socket.IO)
- [ ] Task assignment to employees
- [ ] Messaging system
- [ ] Announcements
- [ ] Performance analytics
- [ ] Commission override by admin
- [ ] Employee search and filter

## Troubleshooting

### Port already in use
- Backend: Change PORT in `.env`
- Frontend: Vite auto-selects port if 5173 is busy

### Database locked
- Delete `database.db` and restart

### CORS errors
- Ensure `CORS_ORIGIN` in backend `.env` matches frontend URL

### Frontend not connecting to API
- Check if backend is running on `http://localhost:5000`
- Verify `proxy` in `vite.config.js`

## License

Private - Proprietary Business Management System

## Support

For issues or questions, contact the development team.
