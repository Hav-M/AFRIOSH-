require('dotenv').config();

const app = require('./app');
const { runMigrations } = require('./config/migrate');

const PORT = process.env.PORT || 5000;

async function startServer() {
  await runMigrations();

  app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error(error);
  process.exit(1);
});
