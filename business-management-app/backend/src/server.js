require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');

const app = express();
const PORT = process.env.PORT || 3001;

// Import Routes
const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes'); // Import customer routes
const serviceRoutes = require('./routes/serviceRoutes'); // Import service routes
const adminRoutes = require('./routes/adminRoutes'); // Import admin routes

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes); // Use customer routes
app.use('/api/services', serviceRoutes); // Use service routes
app.use('/api/admin', adminRoutes); // Use admin routes

// Basic Route
app.get('/', (req, res) => {
  res.send('Welcome to the Business Management API');
});

// Sync database and start server
async function startServer() {
  try {
    // await sequelize.sync(); // Removed as migrations manage schema
    console.log('Database check (migrations manage schema).');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
  }
}

startServer();
