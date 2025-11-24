const { User } = require('../models');

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Admin access required' });
  }
};

const isEmployee = (req, res, next) => {
  if (req.user && (req.user.role === 'employee' || req.user.role === 'admin')) {
    next();
  } else {
    res.status(403).json({ error: 'Employee or admin access required' });
  }
};

const isApproved = (req, res, next) => {
  if (req.user && req.user.isApproved) {
    next();
  } else {
    res.status(403).json({ error: 'Account not yet approved by admin' });
  }
};

module.exports = {
  isAdmin,
  isEmployee,
  isApproved,
};
