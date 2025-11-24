const { Commission, Customer, Service } = require('../models');

const calculateCommission = async (customerId) => {
  try {
    const customer = await Customer.findByPk(customerId, {
      include: ['service'],
    });

    if (!customer) {
      throw new Error('Customer not found');
    }

    const commissionAmount = (customer.saleAmount * customer.service.commissionPercentage) / 100;

    return {
      amount: parseFloat(commissionAmount.toFixed(2)),
      percentage: customer.service.commissionPercentage,
    };
  } catch (error) {
    console.error('Commission calculation error:', error);
    throw error;
  }
};

const approveCustomer = async (customerId, approvedBy) => {
  try {
    const customer = await Customer.findByPk(customerId);
    if (!customer) {
      throw new Error('Customer not found');
    }

    customer.status = 'approved';
    customer.approvedBy = approvedBy;
    customer.approvedAt = new Date();
    await customer.save();

    // Calculate and create commission
    const commissionData = await calculateCommission(customerId);
    
    const commission = await Commission.create({
      employeeId: customer.employeeId,
      customerId: customerId,
      amount: commissionData.amount,
      percentage: commissionData.percentage,
      status: 'approved',
    });

    return { customer, commission };
  } catch (error) {
    console.error('Approve customer error:', error);
    throw error;
  }
};

const rejectCustomer = async (customerId) => {
  const customer = await Customer.findByPk(customerId);
  if (!customer) {
    throw new Error('Customer not found');
  }

  customer.status = 'rejected';
  await customer.save();
  
  return customer;
};

module.exports = {
  calculateCommission,
  approveCustomer,
  rejectCustomer,
};
