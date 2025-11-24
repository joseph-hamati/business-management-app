const { User } = require('../models');

// Admin gets all pending employee sign-ups
exports.getPendingEmployees = async (req, res) => {
  try {
    const employees = await User.findAll({
      where: { role: 'employee', isApproved: false },
      attributes: ['id', 'username', 'email', 'createdAt'],
    });
    res.json(employees);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Admin approves an employee sign-up
exports.approveEmployee = async (req, res) => {
  const { userId } = req.params;
  try {
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    if (user.role !== 'employee') {
      return res.status(400).json({ msg: 'Only employee accounts can be approved' });
    }
    user.isApproved = true;
    await user.save();
    // TODO: Notify employee of approval
    res.json({ msg: 'Employee approved successfully', user });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Admin rejects an employee sign-up (optional: could just delete)
exports.rejectEmployee = async (req, res) => {
    const { userId } = req.params;
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({ msg: 'User not found' });
      }
      if (user.role !== 'employee') {
        return res.status(400).json({ msg: 'Only employee accounts can be rejected' });
      }
      // For rejection, we might just delete the user or mark them as rejected
      // For now, let's delete
      await user.destroy();
      res.json({ msg: 'Employee rejected and removed successfully' });
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server error');
    }
  };

// Admin gets all employees (approved and pending)
exports.getAllEmployees = async (req, res) => {
  try {
    const employees = await User.findAll({
      where: { role: 'employee' },
      attributes: ['id', 'username', 'email', 'isApproved', 'totalSales', 'totalCommissionEarned', 'createdAt'],
      order: [['createdAt', 'DESC']],
    });
    res.json(employees);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Admin gets all users (admins and employees)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'username', 'email', 'role', 'isApproved', 'totalSales', 'totalCommissionEarned', 'createdAt'],
      order: [['createdAt', 'DESC']],
    });
    res.json(users);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
