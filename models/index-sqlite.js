const { sequelize } = require('../config/database-sqlite');
const User = require('./User');
const Expense = require('./Expense');

// Define associations
User.hasMany(Expense, { foreignKey: 'userId', as: 'expenses' });
Expense.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Sync database
const syncDatabase = async () => {
  try {
    await sequelize.sync({ force: false });
    console.log('✅ Database models synchronized successfully.');
  } catch (error) {
    console.error('❌ Error synchronizing database models:', error);
  }
};

module.exports = {
  sequelize,
  User,
  Expense,
  syncDatabase
};
