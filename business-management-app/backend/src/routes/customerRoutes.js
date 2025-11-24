const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const auth = require('../middleware/auth'); // Our authentication middleware

// @route   POST api/customers
// @desc    Employee adds a new customer
// @access  Private (Employee)
router.post('/', auth(['employee', 'admin']), customerController.addCustomer);

// @route   GET api/customers/employee
// @desc    Employee gets their own customers
// @access  Private (Employee)
router.get('/employee', auth(['employee', 'admin']), customerController.getEmployeeCustomers);

// @route   GET api/customers
// @desc    Admin gets all customers
// @access  Private (Admin)
router.get('/', auth(['admin']), customerController.getAllCustomers);

// @route   PUT api/customers/:customerId/status
// @desc    Admin approves or rejects a customer
// @access  Private (Admin)
router.put('/:customerId/status', auth(['admin']), customerController.updateCustomerStatus);


module.exports = router;
