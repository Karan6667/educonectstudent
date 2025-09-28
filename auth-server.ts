// Server-only authentication utility
// This file should NEVER be imported in client-side code

import { connectToDatabase } from "./mongodb-server"

export async function validateSessionServer(sessionToken: string) {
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
