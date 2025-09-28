import crypto from "crypto"
import { connectToDatabase } from "./mongodb"
import type { AuditLog } from "./types"

// Encryption utilities for sensitive data
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString("hex")
const ALGORITHM = "aes-256-gcm"

export function encryptSensitiveData(text: string): string {
  try {
    const iv = crypto.randomBytes(16)
    const cipher = crypto.createCipher(ALGORITHM, ENCRYPTION_KEY)

    let encrypted = cipher.update(text, "utf8", "hex")
    encrypted += cipher.final("hex")

    return iv.toString("hex") + ":" + encrypted
  } catch (error) {
    console.error("[v0] Encryption error:", error)
    return text // Fallback to unencrypted in case of error
  }
}

export function decryptSensitiveData(encryptedText: string): string {
  try {
    if (!encryptedText.includes(":")) {
      return encryptedText // Not encrypted
    }

    const [ivHex, encrypted] = encryptedText.split(":")
    const iv = Buffer.from(ivHex, "hex")
    const decipher = crypto.createDecipher(ALGORITHM, ENCRYPTION_KEY)

    let decrypted = decipher.update(encrypted, "hex", "utf8")
    decrypted += decipher.final("utf8")

    return decrypted
  } catch (error) {
    console.error("[v0] Decryption error:", error)
    return encryptedText // Fallback to encrypted text
  }
}

// Rate limiting utilities
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

export function checkRateLimit(identifier: string, maxRequests = 100, windowMs: number = 15 * 60 * 1000): boolean {
  const now = Date.now()
  const windowStart = now - windowMs

  // Clean up old entries
  for (const [key, value] of rateLimitMap.entries()) {
    if (value.resetTime < now) {
      rateLimitMap.delete(key)
    }
  }

  const current = rateLimitMap.get(identifier)

  if (!current || current.resetTime < now) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + windowMs })
    return true
  }

  if (current.count >= maxRequests) {
    return false
  }

  current.count++
  return true
}

// Input validation and sanitization
export function sanitizeInput(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "") // Remove script tags
    .replace(/javascript:/gi, "") // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, "") // Remove event handlers
    .trim()
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email) && email.length <= 255
}

export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long")
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter")
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter")
  }

  if (!/\d/.test(password)) {
    errors.push("Password must contain at least one number")
  }

  return { valid: errors.length === 0, errors }
}

// Audit logging
export async function logAuditEvent(auditLog: Omit<AuditLog, "_id" | "createdAt">): Promise<void> {
  try {
    const { db } = await connectToDatabase()

    await db.collection("auditLogs").insertOne({
      ...auditLog,
      createdAt: new Date(),
    })
  } catch (error) {
    console.error("[v0] Audit logging error:", error)
  }
}

// Data access control
export function checkDataAccess(
  userRole: string,
  userSchoolId: string,
  resourceSchoolId: string,
  resourceType: string,
): boolean {
  // School isolation - users can only access data from their school
  if (userSchoolId !== resourceSchoolId) {
    return false
  }

  // Role-based access control
  switch (userRole) {
    case "admin":
    case "principal":
      return true // Full access to school data

    case "teacher":
      return ["students", "classes", "attendance", "grades"].includes(resourceType)

    case "parent":
      return ["students", "attendance", "grades"].includes(resourceType)

    case "student":
      return ["attendance", "grades"].includes(resourceType)

    default:
      return false
  }
}

// SQL injection prevention for MongoDB
export function sanitizeMongoQuery(query: any): any {
  if (typeof query !== "object" || query === null) {
    return query
  }

  const sanitized: any = {}

  for (const [key, value] of Object.entries(query)) {
    // Prevent NoSQL injection
    if (key.startsWith("$") && !["$eq", "$ne", "$gt", "$gte", "$lt", "$lte", "$in", "$nin"].includes(key)) {
      continue // Skip potentially dangerous operators
    }

    if (typeof value === "object" && value !== null) {
      sanitized[key] = sanitizeMongoQuery(value)
    } else if (typeof value === "string") {
      sanitized[key] = sanitizeInput(value)
    } else {
      sanitized[key] = value
    }
  }

  return sanitized
}

// Session security
export function generateSecureToken(): string {
  return crypto.randomBytes(32).toString("hex")
}

export function hashSensitiveData(data: string): string {
  return crypto.createHash("sha256").update(data).digest("hex")
}

// IP address validation and logging
export function getClientIP(request: any): string {
  return (
    request.headers["x-forwarded-for"]?.split(",")[0] ||
    request.headers["x-real-ip"] ||
    request.connection?.remoteAddress ||
    "unknown"
  )
}

// Content Security Policy headers
export function getSecurityHeaders(): Record<string, string> {
  return {
    "Content-Security-Policy": [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
    ].join("; "),
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  }
}
