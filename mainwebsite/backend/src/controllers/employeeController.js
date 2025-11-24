const { User, Customer, Commission, Task, Notification, Service } = require('../models');
const { sequelize } = require('../models');

const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
    });

    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, profilePhoto } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (phone) user.phone = phone;
    if (profilePhoto) user.profilePhoto = profilePhoto;

    await user.save();

    res.json({ message: 'Profile updated', user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

const addCustomer = async (req, res) => {
  try {
    const { name, email, phone, serviceId, saleAmount, notes } = req.body;

    if (!name || !serviceId || !saleAmount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const service = await Service.findByPk(serviceId);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    const customer = await Customer.create({
      employeeId: req.user.id,
      name,
      email,
      phone,
      serviceId,
      saleAmount,
      notes,
      status: 'pending',
    });

    // Notify admins
    const admins = await User.findAll({ where: { role: 'admin' } });
    for (const admin of admins) {
      await Notification.create({
        userId: admin.id,
        type: 'customer_added',
        title: 'New Customer Submission',
        content: `${req.user.firstName} ${req.user.lastName} added a new customer: ${name}`,
        relatedId: customer.id,
      });
    }

    res.status(201).json({
      message: 'Customer added successfully. Waiting for admin approval.',
      customer: await Customer.findByPk(customer.id, { include: ['service'] }),
    });
  } catch (error) {
    console.error('Add customer error:', error);
    res.status(500).json({ error: 'Failed to add customer' });
  }
};

const getMyCustomers = async (req, res) => {
  try {
    const customers = await Customer.findAll({
      where: { employeeId: req.user.id },
      include: ['service'],
      order: [['createdAt', 'DESC']],
    });

    res.json(customers);
  } catch (error) {
    console.error('Get my customers error:', error);
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
};

const getMyCommissions = async (req, res) => {
  try {
    const commissions = await Commission.findAll({
      where: { employeeId: req.user.id },
      include: ['customer'],
      order: [['createdAt', 'DESC']],
    });

    const total = commissions.reduce((sum, c) => sum + parseFloat(c.amount), 0);

    res.json({
      commissions,
      total: parseFloat(total.toFixed(2)),
    });
  } catch (error) {
    console.error('Get my commissions error:', error);
    res.status(500).json({ error: 'Failed to fetch commissions' });
  }
};

const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.findAll({
      where: { assignedTo: req.user.id },
      include: ['creator'],
      order: [['dueDate', 'ASC']],
    });

    res.json(tasks);
  } catch (error) {
    console.error('Get my tasks error:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
};

const completeTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const task = await Task.findByPk(taskId);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    if (task.assignedTo !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    task.status = 'completed';
    task.completedAt = new Date();
    await task.save();

    res.json({ message: 'Task marked as completed', task });
  } catch (error) {
    console.error('Complete task error:', error);
    res.status(500).json({ error: 'Failed to complete task' });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const totalCustomers = await Customer.count({
      where: { employeeId: req.user.id, status: 'approved' },
    });

    const totalSales = await sequelize.query(
      `SELECT SUM(saleAmount) as total FROM "Customers" 
       WHERE employeeId = :employeeId AND status = 'approved'`,
      {
        replacements: { employeeId: req.user.id },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    const totalCommission = await sequelize.query(
      `SELECT SUM(amount) as total FROM "Commissions" 
       WHERE employeeId = :employeeId AND status = 'approved'`,
      {
        replacements: { employeeId: req.user.id },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    const pendingTasks = await Task.count({
      where: { assignedTo: req.user.id, status: ['pending', 'in-progress'] },
    });

    const completedTasks = await Task.count({
      where: { assignedTo: req.user.id, status: 'completed' },
    });

    const recentCustomers = await Customer.findAll({
      where: { employeeId: req.user.id },
      include: ['service'],
      limit: 5,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      totalCustomers,
      totalSales: totalSales[0]?.total || 0,
      totalCommission: totalCommission[0]?.total || 0,
      pendingTasks,
      completedTasks,
      recentCustomers,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  addCustomer,
  getMyCustomers,
  getMyCommissions,
  getMyTasks,
  completeTask,
  getDashboardStats,
};
