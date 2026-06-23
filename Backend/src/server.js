require('dotenv').config();

const { validateEnv } = require('./config/env');
const { verifyEmailConfig } = require('./utils/email');

// Validate configuration before anything else touches it.
validateEnv();

const app = require('./app');
const { runPrismaMigrations } = require('./config/prismaMigrate');

const PORT = process.env.PORT || 5000;

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});

async function startServer() {
  await runPrismaMigrations();
  await verifyEmailConfig();

  app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error(error);
  process.exit(1);
});
