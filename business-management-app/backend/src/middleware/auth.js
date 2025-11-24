const jwt = require('jsonwebtoken');
const { User } = require('../models');

module.exports = (roles = []) => {
  if (typeof roles === 'string') {
    roles = [roles];
  }

  return async (req, res, next) => {
    // Get token from header
    const authHeader = req.header('Authorization');
    if (!authHeader) {
      return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    const token = authHeader.split(' ')[1]; // Expects "Bearer TOKEN"

    // Check if not token
    if (!token) {
      return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded.user; // Attach user payload from token

      // Fetch the actual user from DB to ensure they exist and their role is current
      const user = await User.findByPk(req.user.id);
      if (!user) {
        return res.status(401).json({ msg: 'User not found, authorization denied' });
      }

      // Check for user role
      if (roles.length && !roles.includes(user.role)) {
        return res.status(403).json({ msg: 'Access denied, you do not have the necessary permissions' });
      }

      // Check if employee is approved (if applicable)
      if (user.role === 'employee' && !user.isApproved && !roles.includes('admin')) {
        return res.status(403).json({ msg: 'Your account is awaiting admin approval.' });
      }
      
      req.user.role = user.role; // Ensure the role on req.user is up-to-date from DB
      req.user.isApproved = user.isApproved; // Ensure approval status is up-to-date

      next();
    } catch (err) {
      console.error('Token verification failed:', err.message);
      res.status(401).json({ msg: 'Token is not valid' });
    }
  };
};
