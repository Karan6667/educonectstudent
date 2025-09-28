const { MongoClient } = require('mongodb');

const MONGODB_URI = "mongodb+srv://karang:karan003@cluster0.vyavkpz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const MONGODB_DB = "studenttracker";

async function removeValidation() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db(MONGODB_DB);
    
    // Remove validation from users collection
    await db.command({
      collMod: "users",
      validator: {}
    });
    
    console.log('✅ Removed validation from users collection');
    
  } catch (error) {
    console.error('❌ Error removing validation:', error);
  } finally {
    await client.close();
  }
}

removeValidation();
