const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

(async () => {
  const s = await MongoMemoryServer.create();
  console.log('uri:', s.getUri());
  try {
    await mongoose.connect(s.getUri(), { serverSelectionTimeoutMS: 5000 });
    console.log('CONNECTED');
  } catch (e) {
    console.log('FAILED:', e.message);
  }
  await mongoose.disconnect();
  await s.stop();
})();