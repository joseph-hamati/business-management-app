const { Sequelize } = require('sequelize');
const config = require('./config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize({
  ...dbConfig,
  define: {
    timestamps: true,
    underscored: true,
  },
});

module.exports = sequelize;
