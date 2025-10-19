const { sequelize, syncDatabase } = require('../models');

const initDatabase = async () => {
  try {
    console.log('🔄 Initializing SQLite database...');
    
    // Test connection
    await sequelize.authenticate();
    console.log('✅ SQLite database connection established successfully.');
    
    // Sync models (create tables)
    await syncDatabase();
    console.log('✅ Database tables created successfully.');
    
    console.log('🎉 SQLite database initialization completed!');
    console.log('📁 Database file: database.sqlite');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
};

initDatabase();
