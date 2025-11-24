const { approveCustomer } = require('../utils/commission');
const { sequelize, User, Service, Customer } = require('../models');

describe('Customer Approval', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
    await User.create({ id: 'admin-id', email: 'admin@company.com', password: 'pass', firstName: 'Admin', lastName: 'User', role: 'admin', isApproved: true });
    await Service.create({ name: 'Logo Design', basePrice: 500, commissionPercentage: 10 });
  });
  it('approves customer and creates commission', async () => {
    const service = await Service.findOne({ where: { name: 'Logo Design' } });
    const customer = await Customer.create({
      employeeId: 'emp-id',
      name: 'Test Customer',
      serviceId: service.id,
      saleAmount: 1000,
      status: 'pending',
    });
    const result = await approveCustomer(customer.id, 'admin-id');
    expect(result.customer.status).toBe('approved');
    expect(result.commission.amount).toBe(100);
  });
});
