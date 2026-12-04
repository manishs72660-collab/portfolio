require("node:dns/promises").setServers(["1.1.1.1", "8.8.8.8"]);
const mongoose = require('mongoose');
const { env } = require('./config/env');
const connectDB = require('./config/db');
const { initializeRag } = require('./services/ragService');
const app = require('./app');

async function startServer() {
  await connectDB();

  app.listen(env.port, () => {
    console.log(`Server listening on port ${env.port}`);
  });

  initializeRag().catch((error) => {
    console.error('RAG initialization failed; portfolio Q&A will remain unavailable:', error);
  });
}

startServer().catch(async (error) => {
  console.error('Failed to start server:', error.message);
  try {
    await mongoose.disconnect();
  } catch (disconnectError) {
    console.error('Failed to close MongoDB after startup error:', disconnectError.message);
  }
  process.exitCode = 1;
});