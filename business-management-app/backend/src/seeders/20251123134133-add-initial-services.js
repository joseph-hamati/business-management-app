'use strict';
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // Add initial services
    await queryInterface.bulkInsert('Services', [
      {
        id: uuidv4(),
        name: 'Logo design',
        price: 100.00,
        employeeCommissionPercentage: 10.00,
        costPercentage: 45.00, // Placeholder for 45% manufacturing cost
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Website design',
        price: 500.00,
        employeeCommissionPercentage: 10.00,
        costPercentage: 45.00, // Placeholder
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Video editing',
        price: 200.00,
        employeeCommissionPercentage: 10.00, // Standardized to 10%
        costPercentage: 45.00, // Placeholder
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ], {});

    // Add initial admin users
    const hashedPassword = await bcrypt.hash('JesusSves2025', 10);
    await queryInterface.bulkInsert('Users', [
      {
        id: uuidv4(),
        username: 'josephadmin',
        email: 'joseph@example.com', // Using example email
        password: hashedPassword,
        role: 'admin',
        isApproved: true,
        totalSales: 0.00,
        totalCommissionEarned: 0.00,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        username: 'markadmin',
        email: 'mark@example.com', // Using example email
        password: hashedPassword,
        role: 'admin',
        isApproved: true,
        totalSales: 0.00,
        totalCommissionEarned: 0.00,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ], {});
  },

  async down (queryInterface, Sequelize) {
    // Remove all users and services
    await queryInterface.bulkDelete('Users', null, {});
    await queryInterface.bulkDelete('Services', null, {});
  }
};
