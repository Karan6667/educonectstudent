import type { NextRequest } from "next/server"
import { validateSession } from "./auth"
import { checkRateLimit, getClientIP, logAuditEvent } from "./security"

export interface SecureApiContext {
  user: {
    _id: string
    email: string
    role: string
    schoolId: string
  }
  clientIP: string
}

export async function withApiSecurity(
  request: NextRequest,
  requiredRoles: string[] = [],
  rateLimitConfig?: { maxRequests: number; windowMs: number },
): Promise<{ success: true; context: SecureApiContext } | { success: false; error: string; status: number }> {
  try {
    const clientIP = getClientIP(request)

    // Rate limiting
    if (rateLimitConfig) {
      const rateLimitKey = `${clientIP}:${request.nextUrl.pathname}`
      if (!checkRateLimit(rateLimitKey, rateLimitConfig.maxRequests, rateLimitConfig.windowMs)) {
        await logAuditEvent({
          schoolId: "system",
          action: "RATE_LIMIT_EXCEEDED",
          resourceType: "API",
          resourceId: request.nextUrl.pathname,
          ipAddress: clientIP,
          userAgent: request.headers.get("user-agent") || "",
        })

        return {
          success: false,
          error: "Too many requests. Please try again later.",
          status: 429,
        }
      }
    }

    // Authentication
    const sessionToken = request.cookies.get("session")?.value
    if (!sessionToken) {
      return {
        success: false,
        error: "Authentication required",
        status: 401,
      }
    }

    const user = await validateSession(sessionToken)
    if (!user) {
      return {
        success: false,
        error: "Invalid or expired session",
        status: 401,
      }
    }

    // Authorization
    if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
      await logAuditEvent({
        schoolId: user.schoolId,
        userId: user._id.toString(),
        action: "UNAUTHORIZED_ACCESS_ATTEMPT",
        resourceType: "API",
        resourceId: request.nextUrl.pathname,
        ipAddress: clientIP,
        userAgent: request.headers.get("user-agent") || "",
      })

      return {
        success: false,
        error: "Insufficient permissions",
        status: 403,
      }
    }

    return {
      success: true,
      context: {
        user: {
          _id: user._id.toString(),
          email: user.email,
          role: user.role,
          schoolId: user.schoolId,
        },
        clientIP,
      },
    }
  } catch (error) {
    console.error("[v0] API security error:", error)
    return {
      success: false,
      error: "Internal security error",
      status: 500,
    }
  }
}

// Secure API wrapper
export function createSecureApiHandler(
  handler: (request: NextRequest, context: SecureApiContext) => Promise<Response>,
  options: {
    requiredRoles?: string[]
    rateLimit?: { maxRequests: number; windowMs: number }
    auditAction?: string
  } = {},
) {
  return async (request: NextRequest) => {
    const securityResult = await withApiSecurity(request, options.requiredRoles, options.rateLimit)

    if (!securityResult.success) {
      return new Response(JSON.stringify({ error: securityResult.error }), {
        status: securityResult.status,
        headers: { "Content-Type": "application/json" },
      })
    }

    try {
      // Log API access if audit action is specified
      if (options.auditAction) {
        await logAuditEvent({
          schoolId: securityResult.context.user.schoolId,
          userId: securityResult.context.user._id,
          action: options.auditAction,
          resourceType: "API",
          resourceId: request.nextUrl.pathname,
          ipAddress: securityResult.context.clientIP,
          userAgent: request.headers.get("user-agent") || "",
        })
      }

      return await handler(request, securityResult.context)
    } catch (error) {
      console.error("[v0] API handler error:", error)

      // Log error
      await logAuditEvent({
        schoolId: securityResult.context.user.schoolId,
        userId: securityResult.context.user._id,
        action: "API_ERROR",
        resourceType: "API",
        resourceId: request.nextUrl.pathname,
        newValues: { error: error instanceof Error ? error.message : "Unknown error" },
        ipAddress: securityResult.context.clientIP,
        userAgent: request.headers.get("user-agent") || "",
      })

      return new Response(JSON.stringify({ error: "Internal server error" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      })
    }
  }
}
