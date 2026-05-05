import { createApp } from './app.js'
import { connectDB } from './config/db.js'
import { env } from './config/env.js'

const startServer = async () => {
  try {
    await connectDB();

    console.log('[db] connected');

    const app = createApp();

    app.listen(env.PORT, () => {
      console.log(`[api] listening on :${env.PORT} (${env.NODE_ENV})`);
    });

  } catch (err) {
    console.error('[db] failed:', err?.message || err);
    process.exit(1);
  }
};

startServer();