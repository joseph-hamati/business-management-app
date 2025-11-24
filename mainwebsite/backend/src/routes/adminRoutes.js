const express = require('express');
const { isAdmin } = require('../middleware/auth');
const {
  getAllEmployees,
  getPendingApprovals,
  approveEmployee,
  rejectEmployee,
  getPendingCustomers,
  approveCustomerRequest,
  rejectCustomerRequest,
  getServices,
  updateService,
  getDashboardStats,
  createAnnouncement,
} = require('../controllers/adminController');

const router = express.Router();

router.use(isAdmin);

router.get('/employees', getAllEmployees);
router.get('/pending-approvals', getPendingApprovals);
router.post('/approve-employee/:employeeId', approveEmployee);
router.post('/reject-employee/:employeeId', rejectEmployee);

router.get('/pending-customers', getPendingCustomers);
router.post('/approve-customer/:customerId', approveCustomerRequest);
router.post('/reject-customer/:customerId', rejectCustomerRequest);

router.get('/services', getServices);
router.put('/services/:serviceId', updateService);

router.get('/dashboard-stats', getDashboardStats);

router.post('/announcements', createAnnouncement);

module.exports = router;
