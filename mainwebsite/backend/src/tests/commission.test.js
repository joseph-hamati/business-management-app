const { calculateCommission } = require('../utils/commission');
const { sequelize, Service, Customer } = require('../models');

describe('Commission Calculation', () => {
  beforeAll(async () => {
    await sequelize.sync({ force: true });
    await Service.create({ name: 'Logo Design', basePrice: 500, commissionPercentage: 10 });
  });
  it('calculates correct commission', async () => {
    const service = await Service.findOne({ where: { name: 'Logo Design' } });
    const customer = await Customer.create({
      employeeId: 'test-emp',
      name: 'Test Customer',
      serviceId: service.id,
      saleAmount: 1000,
      status: 'approved',
    });
    const result = await calculateCommission(customer.id);
    expect(result.amount).toBe(100);
    expect(result.percentage).toBe(10);
  });
});
