require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const { sequelize } = require('./models');
const { authenticate } = require('./middleware/authenticate');
const { verifyToken } = require('./utils/auth');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const exportRoutes = require('./routes/exportRoutes');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', authenticate, adminRoutes);
app.use('/api/employee', authenticate, employeeRoutes);
app.use('/api/export', authenticate, exportRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// Initialize HTTP server and Socket.IO
const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  },
});

// Make io globally available so models/hooks can emit events
global.io = io;

io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);

  socket.on('authenticate', (token) => {
    try {
      const decoded = verifyToken(token);
      if (decoded && decoded.id) {
        socket.join(decoded.id);
        socket.emit('authenticated', { userId: decoded.id });
        console.log(`Socket ${socket.id} joined room ${decoded.id}`);
      } else {
        socket.emit('unauthorized');
      }
    } catch (err) {
      console.error('Socket auth error:', err);
      socket.emit('unauthorized');
    }
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
  });
});

// Initialize database and start server
const startServer = async () => {
  try {
    // Sync database
    await sequelize.sync({ alter: true });
    console.log('Database synced successfully');

    // Seed initial data (services and admins)
    await seedData();

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup error:', error);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    const { User, Service } = require('./models');
    const { hashPassword } = require('./utils/auth');

    // Create services if they don't exist
    const services = [
      { name: 'Logo Design', description: 'Custom logo design', basePrice: 500, commissionPercentage: 10 },
      { name: 'Website Design', description: 'Modern website design', basePrice: 2000, commissionPercentage: 10 },
      { name: 'Video Editing', description: 'Professional video editing', basePrice: 300, commissionPercentage: 5 },
    ];

    for (const service of services) {
      const exists = await Service.findOne({ where: { name: service.name } });
      if (!exists) {
        await Service.create(service);
        console.log(`Service "${service.name}" created`);
      }
    }

    // Create admin accounts if they don't exist
    const admins = [
      { email: 'joseph@company.com', password: 'Joseph123!', firstName: 'Joseph', lastName: 'Admin' },
      { email: 'mark@company.com', password: 'Mark123!', firstName: 'Mark', lastName: 'Admin' },
    ];

    for (const admin of admins) {
      const exists = await User.findOne({ where: { email: admin.email } });
      if (!exists) {
        const hashedPassword = await hashPassword(admin.password);
        await User.create({
          email: admin.email,
          password: hashedPassword,
          firstName: admin.firstName,
          lastName: admin.lastName,
          role: 'admin',
          isApproved: true,
          isActive: true,
        });
        console.log(`Admin "${admin.firstName}" created`);
      }
    }
  } catch (error) {
    console.error('Seeding error:', error);
  }
};

startServer();

module.exports = { app, io };
