const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const auth = require('../middleware/auth'); // Our authentication middleware

// @route   GET api/services
// @desc    Get all services
// @access  Public (or Private to authenticated users)
router.get('/', serviceController.getAllServices);

// @route   POST api/services
// @desc    Admin adds a new service
// @access  Private (Admin)
router.post('/', auth(['admin']), serviceController.addService);

// @route   PUT api/services/:id
// @desc    Admin updates a service
// @access  Private (Admin)
router.put('/:id', auth(['admin']), serviceController.updateService);

// @route   DELETE api/services/:id
// @desc    Admin deletes a service
// @access  Private (Admin)
router.delete('/:id', auth(['admin']), serviceController.deleteService);

module.exports = router;
