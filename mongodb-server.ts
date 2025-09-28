// Server-only MongoDB connection utility
// This file should NEVER be imported in client-side code

import { MongoClient, type Db } from "mongodb"

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://karang:karan003@cluster0.vyavkpz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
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

    cachedConnection = { client, db }
    console.log("[v0] Connected to MongoDB successfully")

    return cachedConnection
  } catch (error) {
    console.error("[v0] MongoDB connection error:", error)
    throw error
  }
}

export async function closeConnection() {
  if (cachedConnection) {
    await cachedConnection.client.close()
    cachedConnection = null
  }
}
