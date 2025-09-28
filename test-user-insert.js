const { MongoClient } = require('mongodb');

const MONGODB_URI = "mongodb+srv://karang:karan003@cluster0.vyavkpz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const MONGODB_DB = "studenttracker";

async function testUserInsert() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db(MONGODB_DB);
    
    // Get the first school
    const school = await db.collection("schools").findOne({});
    console.log('School found:', school ? school.name : 'No school');
    
    // Create a test user with the exact same structure as existing users
    const testUser = {
      firstName: "Test",
      lastName: "User",
      email: "testuser@example.com",
      username: "testuser123",
      passwordHash: "$2b$12$test.hash.here", // This is just a placeholder
      role: "student",
      schoolId: school._id,
      phone: "+1-555-0000",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    console.log('Attempting to insert test user...');
    const result = await db.collection("users").insertOne(testUser);
    console.log('✅ Test user inserted successfully:', result.insertedId);
    
  } catch (error) {
    console.error('❌ Error inserting test user:', error);
  } finally {
    await client.close();
  }
}

testUserInsert();
