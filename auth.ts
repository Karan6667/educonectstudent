import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { connectToDatabase } from "./mongodb"
import type { User } from "./types"

const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key"
const SESSION_DURATION = 24 * 60 * 60 * 1000 // 24 hours

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

export function generateToken(userId: string, schoolId: string, role: string): string {
  return jwt.sign({ userId, schoolId, role }, JWT_SECRET, { expiresIn: "24h" })
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

export async function authenticateUser(email: string, password: string): Promise<User | null> {
  try {
    const { db } = await connectToDatabase()

    // Find user by email
    const user = await db.collection("users").findOne({
      email: email.toLowerCase(),
      isActive: true,
    })

    if (!user) {
      return null
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.passwordHash)
    if (!isValidPassword) {
      return null
    }

    // Generate session token
    const sessionToken = generateToken(user._id.toString(), user.schoolId, user.role)
    const sessionExpires = new Date(Date.now() + SESSION_DURATION)

    // Update user session
    await db.collection("users").updateOne(
      { _id: user._id },
      {
        $set: {
          sessionToken,
          sessionExpires,
          lastLogin: new Date(),
          updatedAt: new Date(),
        },
      },
    )

    // Log authentication
    await db.collection("auditLogs").insertOne({
      schoolId: user.schoolId,
      userId: user._id.toString(),
      action: "LOGIN",
      resourceType: "USER",
      resourceId: user._id.toString(),
      createdAt: new Date(),
    })

    return {
      ...user,
      sessionToken,
      sessionExpires,
    }
  } catch (error) {
    console.error("[v0] Authentication error:", error)
    return null
  }
}

export async function validateSession(sessionToken: string): Promise<User | null> {
  try {
    const { db } = await connectToDatabase()

    const user = await db.collection("users").findOne({
      sessionToken,
      sessionExpires: { $gt: new Date() },
      isActive: true,
    })

    return user || null
  } catch (error) {
    console.error("[v0] Session validation error:", error)
    return null
  }
}

export async function logoutUser(sessionToken: string): Promise<boolean> {
  try {
    const { db } = await connectToDatabase()

    const result = await db.collection("users").updateOne(
      { sessionToken },
      {
        $unset: { sessionToken: 1, sessionExpires: 1 },
        $set: { updatedAt: new Date() },
      },
    )

    return result.modifiedCount > 0
  } catch (error) {
    console.error("[v0] Logout error:", error)
    return false
  }
}
