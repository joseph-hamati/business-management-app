const { Customer, User, Service, sequelize } = require('../models');

// Employee adds a new customer
exports.addCustomer = async (req, res) => {
  const { name, contact, serviceType, saleAmount, notes, fileAttachment } = req.body;
  const employeeId = req.user.id; // From auth middleware

  try {
    // Validate serviceType against existing services to ensure commissions are calculated correctly
    const service = await Service.findOne({ where: { name: serviceType } });
    if (!service) {
      return res.status(400).json({ msg: 'Invalid service type provided.' });
    }

    const customer = await Customer.create({
      name,
      contact,
      serviceType,
      saleAmount,
      notes,
      fileAttachment,
      employeeId,
      status: 'pending', // Always pending admin approval
    });

    // TODO: Notify admins about new customer submission

    res.status(201).json({ msg: 'Customer added successfully, awaiting admin approval.', customer });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Admin views all customers (with employee details)
exports.getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.findAll({
      include: [
        {
          model: User,
          as: 'employee',
          attributes: ['id', 'username', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(customers);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Admin approves or rejects a customer
exports.updateCustomerStatus = async (req, res) => {
  const { customerId } = req.params;
  const { status } = req.body; // 'approved' or 'rejected'

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ msg: 'Invalid status provided.' });
  }

  try {
    let customer = await Customer.findByPk(customerId);
    if (!customer) {
      return res.status(404).json({ msg: 'Customer not found.' });
    }

    if (status === 'approved' && customer.status !== 'approved') { // Only process if new status is approved and not already approved
      const service = await Service.findOne({ where: { name: customer.serviceType } });
      if (!service) {
        return res.status(400).json({ msg: 'Associated service not found for commission calculation.' });
      }

      const transaction = await sequelize.transaction();
      try {
        const employee = await User.findByPk(customer.employeeId, { transaction });
        if (!employee) {
          throw new Error('Employee not found for customer.');
        }

        const commissionRate = parseFloat(service.employeeCommissionPercentage) / 100;
        const saleAmount = parseFloat(customer.saleAmount);
        const earnedCommission = saleAmount * commissionRate;

        // Update employee's total sales and commission
        employee.totalSales = parseFloat(employee.totalSales) + saleAmount;
        employee.totalCommissionEarned = parseFloat(employee.totalCommissionEarned) + earnedCommission;
        await employee.save({ transaction });

        // Update customer status
        customer.status = status;
        await customer.save({ transaction });

        await transaction.commit();
        // TODO: Notify employee about customer status update and earned commission
        res.json({ msg: `Customer status updated to ${status}. Employee's sales and commission updated.`, customer });

      } catch (error) {
        await transaction.rollback();
        console.error('Transaction failed for customer approval:', error);
        return res.status(500).json({ msg: 'Failed to process customer approval and commission. Rolling back changes.' });
      }
    } else {
        customer.status = status;
        await customer.save();
        // TODO: Notify employee about customer status update
        res.json({ msg: `Customer status updated to ${status}.`, customer });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Employee views their own customers
exports.getEmployeeCustomers = async (req, res) => {
  const employeeId = req.user.id; // From auth middleware

  try {
    const customers = await Customer.findAll({
      where: { employeeId },
      include: [
        {
          model: User,
          as: 'employee',
          attributes: ['id', 'username', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(customers);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
