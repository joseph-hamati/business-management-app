const sequelize = require('../database');
const User = require('./User')(sequelize);
const Service = require('./Service')(sequelize);
const Customer = require('./Customer')(sequelize);
const Commission = require('./Commission')(sequelize);
const Task = require('./Task')(sequelize);
const Message = require('./Message')(sequelize);
const Notification = require('./Notification')(sequelize);
const Announcement = require('./Announcement')(sequelize);

// Define relationships
User.hasMany(Customer, { foreignKey: 'employeeId', as: 'customers' });
Customer.belongsTo(User, { foreignKey: 'employeeId', as: 'employee' });

Customer.belongsTo(Service, { foreignKey: 'serviceId', as: 'service' });
Service.hasMany(Customer, { foreignKey: 'serviceId', as: 'customers' });

User.hasMany(Commission, { foreignKey: 'employeeId', as: 'commissions' });
Commission.belongsTo(User, { foreignKey: 'employeeId', as: 'employee' });

Commission.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });
Customer.hasOne(Commission, { foreignKey: 'customerId', as: 'commission' });

User.hasMany(Task, { foreignKey: 'assignedTo', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assignedTo', as: 'assignee' });

User.hasMany(Task, { foreignKey: 'createdBy', as: 'createdTasks' });
Task.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
Message.belongsTo(User, { foreignKey: 'recipientId', as: 'recipient' });
User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages' });
User.hasMany(Message, { foreignKey: 'recipientId', as: 'receivedMessages' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Announcement, { foreignKey: 'createdBy', as: 'createdAnnouncements' });
Announcement.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

// Emit notifications via Socket.IO when a Notification is created
try {
  Notification.addHook('afterCreate', (notification) => {
    try {
      if (global.io) {
        // Emit to a room named by the user id so only that user receives it
        global.io.to(notification.userId).emit('notification', {
          id: notification.id,
          type: notification.type,
          title: notification.title,
          content: notification.content,
          relatedId: notification.relatedId,
          createdAt: notification.createdAt,
        });
      }
    } catch (err) {
      console.error('Notification hook emit error:', err);
    }
  });
} catch (hookErr) {
  // If model not available or hook fails, log and continue
  console.error('Failed to attach notification hook:', hookErr);
}

module.exports = {
  sequelize,
  User,
  Service,
  Customer,
  Commission,
  Task,
  Message,
  Notification,
  Announcement,
};
