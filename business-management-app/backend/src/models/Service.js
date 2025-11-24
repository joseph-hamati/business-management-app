const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Service = sequelize.define('Service', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    employeeCommissionPercentage: {
      type: DataTypes.DECIMAL(5, 2), // e.g., 10.00 for 10%
      allowNull: false,
    },
    adminCommissionPercentage: {
      type: DataTypes.DECIMAL(5, 2), // e.g., 5.00 for 5% (if applicable, otherwise can be 0 or omitted)
      allowNull: true,
      defaultValue: 0.00,
    },
    costPercentage: {
      type: DataTypes.DECIMAL(5, 2), // e.g., 40.00 for 40% manufacturing cost
      allowNull: false,
      defaultValue: 0.00,
    },
  });

  return Service;
};
