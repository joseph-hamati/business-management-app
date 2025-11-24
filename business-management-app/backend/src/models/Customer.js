const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Customer = sequelize.define('Customer', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    contact: { // Can be phone or email
      type: DataTypes.STRING,
      allowNull: false,
    },
    serviceType: { // Stored as a string, e.g., 'Logo design', 'Website design', 'Video editing'
      type: DataTypes.STRING,
      allowNull: false,
    },
    saleAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
    },
    // Optional file upload field (store path/URL)
    fileAttachment: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  });

  Customer.associate = (models) => {
    Customer.belongsTo(models.User, {
      as: 'employee',
      foreignKey: {
        name: 'employeeId',
        allowNull: false,
      },
    });
    // Assuming serviceType links to a Service record for commission calculation
    // This could be a direct foreign key to the Service model if we want to enforce it DB-wise
    // For now, serviceType is a string and we'll match it programmatically to Service for commissions.
    // If strict FK is needed:
    // Customer.belongsTo(models.Service, {
    //   as: 'serviceProvided',
    //   foreignKey: {
    //     name: 'serviceId',
    //     allowNull: true, // Allow for custom services not in Service table
    //   },
    // });
  };

  return Customer;
};
