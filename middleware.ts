import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import jwt from "jsonwebtoken"

// Define protected routes and their required roles
const protectedRoutes = {
  "/admin": ["admin", "principal"],
  "/teacher": ["teacher"],
  "/parent": ["parent"],
  "/student": ["student"],
  "/api/admin": ["admin", "principal"],
  "/api/teacher": ["teacher"],
  "/api/parent": ["parent"],
  "/api/student": ["student"],
}

// JWT-based session validation (no MongoDB import needed)
function validateJWTToken(token: string) {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback-secret") as any
    return {
      _id: decoded.userId,
      username: decoded.username,
      role: decoded.role,
      schoolId: decoded.schoolId
    }
  } catch (error) {
    return null
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for public routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/test") ||
    pathname.startsWith("/api/simple-test") ||
    pathname.startsWith("/api/test-mongo") ||
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/" ||
    pathname.startsWith("/public")
  ) {
    return NextResponse.next()
  }

  // Check if route requires authentication
  const requiredRoles = Object.entries(protectedRoutes).find(([route]) => pathname.startsWith(route))?.[1]

  if (!requiredRoles) {
    return NextResponse.next()
  }

  // Get session token
  const sessionToken = request.cookies.get("session")?.value

  if (!sessionToken) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  try {
    // Validate JWT token (no database call needed)
    const user = validateJWTToken(sessionToken)

    if (!user) {
      const response = NextResponse.redirect(new URL("/login", request.url))
      response.cookies.delete("session")
      return response
    }

    // Check role permissions
    if (!requiredRoles.includes(user.role)) {
      return NextResponse.redirect(new URL("/unauthorized", request.url))
    }

    // Add user info to headers for API routes
    const response = NextResponse.next()
    response.headers.set("x-user-id", user._id.toString())
    response.headers.set("x-user-role", user.role)
    response.headers.set("x-school-id", user.schoolId)

    return response
  } catch (error) {
    console.error("[v0] Middleware error:", error)
    const response = NextResponse.redirect(new URL("/login", request.url))
    response.cookies.delete("session")
    return response
  }
}

export const config = {
  matcher: [
    /*
     * Match protected routes that need authentication
     */
    "/admin/:path*",
    "/teacher/:path*", 
    "/parent/:path*",
    "/student/:path*",
  ],
}