const { Service } = require('../models');

// Get all services
exports.getAllServices = async (req, res) => {
  try {
    const services = await Service.findAll();
    res.json(services);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Get a single service by ID or name (optional)
exports.getService = async (req, res) => {
  const { id } = req.params;
  try {
    const service = await Service.findByPk(id);
    if (!service) {
      return res.status(404).json({ msg: 'Service not found' });
    }
    res.json(service);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Admin can add a new service
exports.addService = async (req, res) => {
  const { name, price, employeeCommissionPercentage, adminCommissionPercentage } = req.body;
  try {
    const service = await Service.create({
      name,
      price,
      employeeCommissionPercentage,
      adminCommissionPercentage,
    });
    res.status(201).json({ msg: 'Service added successfully', service });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Admin can update a service
exports.updateService = async (req, res) => {
  const { id } = req.params;
  const { name, price, employeeCommissionPercentage, adminCommissionPercentage } = req.body;
  try {
    let service = await Service.findByPk(id);
    if (!service) {
      return res.status(404).json({ msg: 'Service not found' });
    }
    service.name = name || service.name;
    service.price = price || service.price;
    service.employeeCommissionPercentage = employeeCommissionPercentage || service.employeeCommissionPercentage;
    service.adminCommissionPercentage = adminCommissionPercentage || service.adminCommissionPercentage;
    await service.save();
    res.json({ msg: 'Service updated successfully', service });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// Admin can delete a service
exports.deleteService = async (req, res) => {
  const { id } = req.params;
  try {
    const service = await Service.findByPk(id);
    if (!service) {
      return res.status(404).json({ msg: 'Service not found' });
    }
    await service.destroy();
    res.json({ msg: 'Service deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
