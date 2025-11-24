const { User, Customer, Commission, Task, Notification, Service, Announcement } = require('../models');
const { approveCustomer, rejectCustomer } = require('../utils/commission');
const { sequelize } = require('../models');

const getAllEmployees = async (req, res) => {
  try {
    const employees = await User.findAll({
      where: { role: 'employee' },
      attributes: { exclude: ['password'] },
    });

    res.json(employees);
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
};

const getPendingApprovals = async (req, res) => {
  try {
    const pendingUsers = await User.findAll({
      where: {
        role: 'employee',
        isApproved: false,
      },
      attributes: { exclude: ['password'] },
    });

    res.json(pendingUsers);
  } catch (error) {
    console.error('Get pending approvals error:', error);
    res.status(500).json({ error: 'Failed to fetch pending approvals' });
  }
};

const approveEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;

    const employee = await User.findByPk(employeeId);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    employee.isApproved = true;
    await employee.save();

    // Create notification
    await Notification.create({
      userId: employee.id,
      type: 'announcement',
      title: 'Account Approved',
      content: 'Your account has been approved by an admin. You can now start adding customers and completing tasks.',
    });

    res.json({ message: 'Employee approved', employee });
  } catch (error) {
    console.error('Approve employee error:', error);
    res.status(500).json({ error: 'Failed to approve employee' });
  }
};

const rejectEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;

    const employee = await User.findByPk(employeeId);
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    employee.isActive = false;
    await employee.save();

    res.json({ message: 'Employee rejected', employee });
  } catch (error) {
    console.error('Reject employee error:', error);
    res.status(500).json({ error: 'Failed to reject employee' });
  }
};

const getPendingCustomers = async (req, res) => {
  try {
    const customers = await Customer.findAll({
      where: { status: 'pending' },
      include: ['employee', 'service'],
    });

    res.json(customers);
  } catch (error) {
    console.error('Get pending customers error:', error);
    res.status(500).json({ error: 'Failed to fetch pending customers' });
  }
};

const approveCustomerRequest = async (req, res) => {
  try {
    const { customerId } = req.params;

    const result = await approveCustomer(customerId, req.user.id);

    // Notify employee
    await Notification.create({
      userId: result.customer.employeeId,
      type: 'customer_approved',
      title: 'Customer Approved',
      content: `Your customer "${result.customer.name}" has been approved!`,
      relatedId: customerId,
    });

    res.json({ message: 'Customer approved', data: result });
  } catch (error) {
    console.error('Approve customer error:', error);
    res.status(500).json({ error: 'Failed to approve customer' });
  }
};

const rejectCustomerRequest = async (req, res) => {
  try {
    const { customerId } = req.params;
    const customer = await rejectCustomer(customerId);

    // Notify employee
    await Notification.create({
      userId: customer.employeeId,
      type: 'customer_rejected',
      title: 'Customer Rejected',
      content: `Your customer "${customer.name}" has been rejected.`,
      relatedId: customerId,
    });

    res.json({ message: 'Customer rejected', customer });
  } catch (error) {
    console.error('Reject customer error:', error);
    res.status(500).json({ error: 'Failed to reject customer' });
  }
};

const getServices = async (req, res) => {
  try {
    const services = await Service.findAll();
    res.json(services);
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
};

const updateService = async (req, res) => {
  try {
    const { serviceId } = req.params;
    const { basePrice, commissionPercentage } = req.body;

    const service = await Service.findByPk(serviceId);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    if (basePrice !== undefined) service.basePrice = basePrice;
    if (commissionPercentage !== undefined) service.commissionPercentage = commissionPercentage;

    await service.save();
    res.json({ message: 'Service updated', service });
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({ error: 'Failed to update service' });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const totalEmployees = await User.count({ where: { role: 'employee', isApproved: true } });
    const totalCustomers = await Customer.count({ where: { status: 'approved' } });
    
    const totalRevenue = await sequelize.query(
      `SELECT SUM(saleAmount) as total FROM "Customers" WHERE status = 'approved'`,
      { type: sequelize.QueryTypes.SELECT }
    );

    const totalCommissions = await sequelize.query(
      `SELECT SUM(amount) as total FROM "Commissions" WHERE status = 'approved'`,
      { type: sequelize.QueryTypes.SELECT }
    );

    const topEmployee = await sequelize.query(
      `SELECT 
        u.id, u.firstName, u.lastName, 
        COUNT(DISTINCT c.id) as customerCount,
        SUM(c.saleAmount) as totalSales
      FROM "Users" u
      LEFT JOIN "Customers" c ON u.id = c.employeeId AND c.status = 'approved'
      WHERE u.role = 'employee'
      GROUP BY u.id
      ORDER BY totalSales DESC
      LIMIT 1`,
      { type: sequelize.QueryTypes.SELECT }
    );

    const serviceBreakdown = await sequelize.query(
      `SELECT 
        s.name,
        COUNT(c.id) as count,
        SUM(c.saleAmount) as total
      FROM "Services" s
      LEFT JOIN "Customers" c ON s.id = c.serviceId AND c.status = 'approved'
      GROUP BY s.id, s.name`,
      { type: sequelize.QueryTypes.SELECT }
    );

    const recentCustomers = await Customer.findAll({
      where: { status: 'pending' },
      include: ['employee', 'service'],
      limit: 10,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      totalEmployees,
      totalCustomers,
      totalRevenue: totalRevenue[0]?.total || 0,
      totalCommissions: totalCommissions[0]?.total || 0,
      topEmployee: topEmployee[0] || null,
      serviceBreakdown,
      recentCustomers,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

const createAnnouncement = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content required' });
    }

    const announcement = await Announcement.create({
      createdBy: req.user.id,
      title,
      content,
    });

    res.status(201).json({ message: 'Announcement created', announcement });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({ error: 'Failed to create announcement' });
  }
};

module.exports = {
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
};
