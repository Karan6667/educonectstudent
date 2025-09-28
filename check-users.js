const { MongoClient } = require('mongodb');

const MONGODB_URI = "mongodb+srv://karang:karan003@cluster0.vyavkpz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const MONGODB_DB = "studenttracker";

async function checkUsers() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db(MONGODB_DB);
    
    // Get all users
    const users = await db.collection("users").find({}).toArray();
    console.log('All users in database:');
    users.forEach((user, index) => {
      console.log(`\nUser ${index + 1}:`);
      console.log(`- Username: ${user.username || 'N/A'}`);
      console.log(`- Email: ${user.email}`);
      console.log(`- Role: ${user.role}`);
      console.log(`- First Name: ${user.firstName}`);
      console.log(`- Last Name: ${user.lastName}`);
      console.log(`- Active: ${user.isActive}`);
    });
    
  } catch (error) {
    console.error('❌ Error checking users:', error);
  } finally {
    await client.close();
  }
}

checkUsers();
