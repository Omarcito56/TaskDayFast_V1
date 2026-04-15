require('dotenv').config();
const app = require('./app');
const { getPool } = require('./config/db');

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    // Test database connection on startup
    console.log('🔌 Connecting to SQL Server...');
    await getPool();
    console.log('✅ Database connected successfully.');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 TaskDayFast API running on http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to connect to database:', err.message);
    process.exit(1);
  }
};

start();
