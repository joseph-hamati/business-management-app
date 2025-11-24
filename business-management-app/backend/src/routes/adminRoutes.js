const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth'); // Our authentication middleware

// All routes here require admin role
router.use(auth(['admin']));

// @route   GET api/admin/employees/pending
// @desc    Admin gets all pending employee sign-ups
// @access  Private (Admin)
router.get('/employees/pending', adminController.getPendingEmployees);

// @route   PUT api/admin/employees/:userId/approve
// @desc    Admin approves an employee sign-up
// @access  Private (Admin)
router.put('/employees/:userId/approve', adminController.approveEmployee);

// @route   DELETE api/admin/employees/:userId/reject
// @desc    Admin rejects an employee sign-up (deletes account)
// @access  Private (Admin)
router.delete('/employees/:userId/reject', adminController.rejectEmployee);

// @route   GET api/admin/employees
// @desc    Admin gets all employees (approved and pending)
// @access  Private (Admin)
router.get('/employees', adminController.getAllEmployees);

// @route   GET api/admin/users
// @desc    Admin gets all users (admins and employees)
// @access  Private (Admin)
router.get('/users', adminController.getAllUsers);

module.exports = router;
