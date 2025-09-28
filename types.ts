export interface School {
  _id?: string
  name: string
  code: string
  address?: string
  phone?: string
  email?: string
  subscriptionPlan: "basic" | "premium" | "enterprise"
  maxStudents: number
  createdAt: Date
  updatedAt: Date
}

export interface User {
  _id?: string
  schoolId: string
  email: string
  passwordHash: string
  firstName: string
  lastName: string
  role: "admin" | "principal" | "teacher" | "parent" | "student"
  phone?: string
  isActive: boolean
  lastLogin?: Date
  sessionToken?: string
  sessionExpires?: Date
  createdAt: Date
  updatedAt: Date
}

export interface Student {
  _id?: string
  schoolId: string
  studentId: string
  firstName: string
  lastName: string
  dateOfBirth?: Date
  gradeLevel?: number
  classId?: string
  parentId?: string
  address?: string
  emergencyContact?: string
  medicalInfo?: string
  enrollmentDate: Date
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Class {
  _id?: string
  schoolId: string
  name: string
  gradeLevel?: number
  teacherId?: string
  subject?: string
  roomNumber?: string
  maxCapacity: number
  academicYear: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Attendance {
  _id?: string
  schoolId: string
  studentId: string
  classId: string
  date: Date
  status: "present" | "absent" | "late" | "excused"
  markedBy?: string
  notes?: string
  createdAt: Date
}

export interface Grade {
  _id?: string
  schoolId: string
  studentId: string
  classId: string
  assignmentName: string
  gradeValue?: number
  maxPoints?: number
  gradeType: "quiz" | "exam" | "homework" | "project"
  dateAssigned?: Date
  dateDue?: Date
  dateGraded?: Date
  teacherId?: string
  comments?: string
  createdAt: Date
  updatedAt: Date
}

export interface AuditLog {
  _id?: string
  schoolId: string
  userId?: string
  action: string
  resourceType?: string
  resourceId?: string
  oldValues?: any
  newValues?: any
  ipAddress?: string
  userAgent?: string
  createdAt: Date
}

export interface DashboardStats {
  totalStudents: number
  totalTeachers: number
  totalClasses: number
  attendanceRate: number
  recentActivity: AuditLog[]
}
