const { MongoClient } = require('mongodb');

const MONGODB_URI = "mongodb+srv://karang:karan003@cluster0.vyavkpz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const MONGODB_DB = "studenttracker";

async function testConnection() {
  const client = new MongoClient(MONGODB_URI, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    compressors: [], // Disable compression
  });

  try {
    console.log('Testing MongoDB connection...');
    await client.connect();
    console.log('✅ Connected to MongoDB successfully');
    
    const db = client.db(MONGODB_DB);
    
    // Test a simple query
    const schools = await db.collection('schools').findOne({});
    console.log('✅ Database query successful');
    console.log('Sample school:', schools ? schools.name : 'No schools found');
    
    // Test user collection
    const users = await db.collection('users').countDocuments();
    console.log(`✅ Found ${users} users in database`);
    
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
  } finally {
    await client.close();
    console.log('Connection closed');
  }
}

testConnection();
