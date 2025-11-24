const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { validationResult } = require('express-validator'); // Import validationResult

// Employee Signup
exports.signup = async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { username, email, password } = req.body;

  try {
    // Check if user already exists
    let user = await User.findOne({ where: { email } });
    if (user) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user (employee by default, not approved)
    user = await User.create({
      username,
      email,
      password: hashedPassword,
      role: 'employee',
      isApproved: false,
    });

    // Generate JWT token (optional for signup, but useful for immediate login)
    const payload = {
      user: {
        id: user.id,
        role: user.role,
      },
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
      (err, token) => {
        if (err) throw err;
        res.status(201).json({ msg: 'Employee registered successfully. Awaiting admin approval.', token });
      }
    );

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// User Login
exports.login = async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;
  console.log(`Login attempt for email: ${email}`); // Log incoming email

  try {
    // Check if user exists
    let user = await User.findOne({ where: { email } });
    if (!user) {
      console.log('User not found in database.'); // Log user not found
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    console.log('User found in database.');

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('Password comparison failed.'); // Log password mismatch
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    console.log('Password comparison successful.');

    // Check if employee is approved by admin
    if (user.role === 'employee' && !user.isApproved) {
      console.log('User is an unapproved employee.');
      return res.status(403).json({ msg: 'Your account is awaiting admin approval.' });
    }

    // Generate JWT token
    const payload = {
      user: {
        id: user.id,
        role: user.role,
      },
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
      (err, token) => {
        if (err) throw err;
        console.log('Login successful, token generated.');
        res.json({ token, role: user.role });
      }
    );

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
