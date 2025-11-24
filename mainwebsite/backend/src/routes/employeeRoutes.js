const express = require('express');
const { isEmployee, isApproved } = require('../middleware/auth');
const {
  getProfile,
  updateProfile,
  addCustomer,
  getMyCustomers,
  getMyCommissions,
  getMyTasks,
  completeTask,
  getDashboardStats,
} = require('../controllers/employeeController');

const router = express.Router();

router.use(isEmployee);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);

router.post('/customers', isApproved, addCustomer);
router.get('/customers', isApproved, getMyCustomers);

router.get('/commissions', getMyCommissions);

router.get('/tasks', getMyTasks);
router.post('/tasks/:taskId/complete', completeTask);

router.get('/dashboard-stats', getDashboardStats);

module.exports = router;
