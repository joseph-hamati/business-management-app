const express = require('express');
const { isAdmin } = require('../middleware/auth');
const { exportCustomersCsv, exportCustomersPdf } = require('../controllers/exportController');

const router = express.Router();

router.use(isAdmin);
router.get('/customers/csv', exportCustomersCsv);
router.get('/customers/pdf', exportCustomersPdf);

module.exports = router;
