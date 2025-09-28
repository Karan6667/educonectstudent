const { MongoClient } = require('mongodb');

const MONGODB_URI = "mongodb+srv://karang:karan003@cluster0.vyavkpz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const MONGODB_DB = "studenttracker";

async function testExactUser() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db(MONGODB_DB);
    
    // Get the first school
    const school = await db.collection("schools").findOne({});
    console.log('School found:', school ? school.name : 'No school');
    
    // Create a test user that exactly matches the structure of existing users
    const testUser = {
      schoolId: school._id,
      email: "newuser@example.com",
      passwordHash: "$2b$12$test.hash.here", // This is just a placeholder
      firstName: "New",
      lastName: "User",
      role: "student",
      phone: "+1-555-0000",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    console.log('Attempting to insert test user with exact structure...');
    console.log('User structure:', JSON.stringify(testUser, null, 2));
    
    const result = await db.collection("users").insertOne(testUser);
    console.log('✅ Test user inserted successfully:', result.insertedId);
    
  } catch (error) {
    console.error('❌ Error inserting test user:', error);
    if (error.errInfo && error.errInfo.details) {
      console.log('Validation details:', JSON.stringify(error.errInfo.details, null, 2));
    }
  } finally {
    await client.close();
  }
}

testExactUser();
