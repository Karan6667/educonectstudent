import { MongoClient, type Db } from "mongodb"

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://karang:karan003@cluster0.vyavkpz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
const MONGODB_DB = process.env.MONGODB_DB || "studenttracker"

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable")
}

interface MongoConnection {
  client: MongoClient
  db: Db
}

let cachedConnection: MongoConnection | null = null

export async function connectToDatabase(): Promise<MongoConnection> {
  if (cachedConnection) {
    return cachedConnection
  }

  try {
    const client = new MongoClient(MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      compressors: [], // Disable compression to avoid snappy issues
    })

    await client.connect()
    const db = client.db(MONGODB_DB)

    // Create indexes for performance
    await createIndexes(db)

    cachedConnection = { client, db }
    console.log("[v0] Connected to MongoDB successfully")

    return cachedConnection
  } catch (error) {
    console.error("[v0] MongoDB connection error:", error)
    throw error
  }
}

async function createIndexes(db: Db) {
  try {
    // Users collection indexes
    await db.collection("users").createIndex({ email: 1 }, { unique: true })
    await db.collection("users").createIndex({ schoolId: 1, role: 1 })
    await db.collection("users").createIndex({ sessionToken: 1, sessionExpires: 1 })

    // Students collection indexes
    await db.collection("students").createIndex({ schoolId: 1, studentId: 1 }, { unique: true })
    await db.collection("students").createIndex({ schoolId: 1, classId: 1 })
    await db.collection("students").createIndex({ parentId: 1 })

    // Classes collection indexes
    await db.collection("classes").createIndex({ schoolId: 1, teacherId: 1 })
    await db.collection("classes").createIndex({ gradeLevel: 1 })

    // Attendance collection indexes (compound for performance)
    await db.collection("attendance").createIndex({ schoolId: 1, date: -1 })
    await db.collection("attendance").createIndex({ studentId: 1, date: -1 })
    await db.collection("attendance").createIndex({ classId: 1, date: -1 })

    // Grades collection indexes
    await db.collection("grades").createIndex({ studentId: 1, dateAssigned: -1 })
    await db.collection("grades").createIndex({ classId: 1, dateAssigned: -1 })

    // Audit logs indexes
    await db.collection("auditLogs").createIndex({ schoolId: 1, createdAt: -1 })
    await db.collection("auditLogs").createIndex({ userId: 1, createdAt: -1 })

    console.log("[v0] Database indexes created successfully")
  } catch (error) {
    console.error("[v0] Error creating indexes:", error)
  }
}

export async function closeConnection() {
  if (cachedConnection) {
    await cachedConnection.client.close()
    cachedConnection = null
  }
}
