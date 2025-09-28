# EduConnect StudentTracker - Database Schema Documentation

## Overview

This document provides a comprehensive overview of the database design for the EduConnect StudentTracker platform, addressing the requirements for fast login, secure data isolation, and scalable architecture.

## Database Architecture

### Technology Stack
- **Database**: MongoDB (Document-based NoSQL)
- **Connection**: MongoDB Atlas Cloud
- **Indexing**: Compound indexes for performance optimization
- **Security**: Field-level encryption, role-based access control
- **Scalability**: Sharding by schoolId for multi-tenancy

## Entity Relationship Diagram

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     SCHOOLS     │    │      USERS      │    │    STUDENTS     │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ _id (PK)        │    │ _id (PK)        │    │ _id (PK)        │
│ name            │    │ schoolId (FK)   │◄───┤ schoolId (FK)   │
│ code (UNIQUE)   │    │ email (UNIQUE)  │    │ studentId       │
│ address         │    │ passwordHash    │    │ firstName       │
│ phone           │    │ firstName       │    │ lastName        │
│ email           │    │ lastName        │    │ dateOfBirth     │
│ subscriptionPlan│    │ role            │    │ gradeLevel      │
│ maxStudents     │    │ phone           │    │ classId (FK)    │
│ createdAt       │    │ isActive        │    │ parentId (FK)   │
│ updatedAt       │    │ lastLogin       │    │ address         │
└─────────────────┘    │ sessionToken    │    │ emergencyContact│
                       │ sessionExpires  │    │ medicalInfo     │
                       │ createdAt       │    │ enrollmentDate  │
                       │ updatedAt       │    │ isActive        │
                       └─────────────────┘    │ createdAt       │
                                              │ updatedAt       │
                                              └─────────────────┘
                                                       │
                                                       │
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     CLASSES     │    │   ATTENDANCE    │    │     GRADES      │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ _id (PK)        │    │ _id (PK)        │    │ _id (PK)        │
│ schoolId (FK)   │    │ schoolId (FK)   │    │ schoolId (FK)   │
│ name            │    │ studentId (FK)  │    │ studentId (FK)  │
│ gradeLevel      │    │ classId (FK)    │    │ classId (FK)    │
│ teacherId (FK)  │    │ date            │    │ assignmentName  │
│ subject         │    │ status          │    │ gradeValue      │
│ roomNumber      │    │ markedBy        │    │ maxPoints       │
│ maxCapacity     │    │ notes           │    │ gradeType       │
│ academicYear    │    │ createdAt       │    │ dateAssigned    │
│ isActive        │    └─────────────────┘    │ dateDue         │
│ createdAt       │                           │ dateGraded      │
│ updatedAt       │                           │ teacherId (FK)  │
└─────────────────┘                           │ comments        │
                                              │ createdAt       │
                                              │ updatedAt       │
                                              └─────────────────┘

┌─────────────────┐
│   AUDIT LOGS    │
├─────────────────┤
│ _id (PK)        │
│ schoolId (FK)   │
│ userId (FK)     │
│ action          │
│ resourceType    │
│ resourceId      │
│ oldValues       │
│ newValues       │
│ ipAddress       │
│ userAgent       │
│ createdAt       │
└─────────────────┘
```

## Collection Schemas

### 1. Schools Collection
```javascript
{
  _id: ObjectId,
  name: String,                    // School name
  code: String,                    // Unique school code
  address: String,                 // School address
  phone: String,                   // Contact phone
  email: String,                   // Contact email
  subscriptionPlan: String,        // "basic" | "premium" | "enterprise"
  maxStudents: Number,             // Maximum students allowed
  createdAt: Date,
  updatedAt: Date
}
```

### 2. Users Collection
```javascript
{
  _id: ObjectId,
  schoolId: String,                // Reference to school
  email: String,                   // Unique email
  passwordHash: String,            // Bcrypt hashed password
  firstName: String,
  lastName: String,
  role: String,                    // "admin" | "principal" | "teacher" | "parent" | "student"
  phone: String,
  isActive: Boolean,
  lastLogin: Date,
  sessionToken: String,            // JWT session token
  sessionExpires: Date,            // Session expiration
  createdAt: Date,
  updatedAt: Date
}
```

### 3. Students Collection
```javascript
{
  _id: ObjectId,
  schoolId: String,                // Reference to school
  studentId: String,               // Unique student ID within school
  firstName: String,
  lastName: String,
  dateOfBirth: Date,
  gradeLevel: Number,              // 1-12
  classId: String,                 // Reference to class
  parentId: String,                // Reference to parent user
  address: String,
  emergencyContact: String,
  medicalInfo: String,             // Encrypted sensitive data
  enrollmentDate: Date,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### 4. Classes Collection
```javascript
{
  _id: ObjectId,
  schoolId: String,                // Reference to school
  name: String,                    // Class name
  gradeLevel: Number,              // 1-12
  teacherId: String,               // Reference to teacher user
  subject: String,                 // Subject name
  roomNumber: String,
  maxCapacity: Number,
  academicYear: String,            // e.g., "2024-2025"
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### 5. Attendance Collection
```javascript
{
  _id: ObjectId,
  schoolId: String,                // Reference to school
  studentId: String,               // Reference to student
  classId: String,                 // Reference to class
  date: Date,                      // Attendance date
  status: String,                  // "present" | "absent" | "late" | "excused"
  markedBy: String,                // Reference to user who marked
  notes: String,                   // Optional notes
  createdAt: Date
}
```

### 6. Grades Collection
```javascript
{
  _id: ObjectId,
  schoolId: String,                // Reference to school
  studentId: String,               // Reference to student
  classId: String,                 // Reference to class
  assignmentName: String,
  gradeValue: Number,              // Points earned
  maxPoints: Number,               // Maximum possible points
  gradeType: String,               // "quiz" | "exam" | "homework" | "project"
  dateAssigned: Date,
  dateDue: Date,
  dateGraded: Date,
  teacherId: String,               // Reference to teacher
  comments: String,                // Teacher comments
  createdAt: Date,
  updatedAt: Date
}
```

### 7. Audit Logs Collection
```javascript
{
  _id: ObjectId,
  schoolId: String,                // Reference to school
  userId: String,                  // Reference to user (optional)
  action: String,                  // Action performed
  resourceType: String,            // Type of resource accessed
  resourceId: String,              // ID of resource accessed
  oldValues: Object,               // Previous values (encrypted)
  newValues: Object,               // New values (encrypted)
  ipAddress: String,               // Client IP address
  userAgent: String,               // Client user agent
  createdAt: Date
}
```

## Performance Optimization Strategy

### 1. Indexing Strategy

#### Compound Indexes for Performance
```javascript
// Users collection
{ email: 1 } - Unique index for login
{ schoolId: 1, role: 1 } - Role-based queries
{ sessionToken: 1, sessionExpires: 1 } - Session validation
{ schoolId: 1, isActive: 1 } - Active users by school

// Students collection
{ schoolId: 1, studentId: 1 } - Unique student within school
{ schoolId: 1, classId: 1 } - Students by class
{ parentId: 1 } - Students by parent
{ schoolId: 1, gradeLevel: 1 } - Students by grade

// Attendance collection
{ schoolId: 1, date: -1 } - Daily attendance queries
{ studentId: 1, date: -1 } - Student attendance history
{ classId: 1, date: -1 } - Class attendance
{ schoolId: 1, studentId: 1, date: -1 } - Student attendance by school

// Grades collection
{ studentId: 1, dateAssigned: -1 } - Student grades
{ classId: 1, dateAssigned: -1 } - Class grades
{ schoolId: 1, studentId: 1 } - Student grades by school
{ teacherId: 1, dateGraded: -1 } - Teacher grading history
```

### 2. Query Optimization

#### Fast Login Strategy
```javascript
// Single query login with session caching
db.users.findOne({
  email: email,
  isActive: true
}, {
  projection: {
    _id: 1,
    email: 1,
    passwordHash: 1,
    firstName: 1,
    lastName: 1,
    role: 1,
    schoolId: 1
  }
})
```

#### Dashboard Loading Optimization
```javascript
// Aggregation pipeline for teacher dashboard
db.attendance.aggregate([
  {
    $match: {
      schoolId: schoolId,
      classId: { $in: classIds },
      date: { $gte: today }
    }
  },
  {
    $group: {
      _id: "$status",
      count: { $sum: 1 }
    }
  }
])
```

### 3. Caching Strategy

#### Session Caching
- JWT tokens with 24-hour expiration
- Redis cache for active sessions (optional)
- Database session storage with automatic cleanup

#### Data Caching
- Dashboard statistics cached for 5 minutes
- Student lists cached for 15 minutes
- Class information cached for 1 hour

## Security Implementation

### 1. Data Isolation

#### School-Level Isolation
```javascript
// All queries include schoolId filter
const query = {
  schoolId: user.schoolId,
  // ... other filters
}
```

#### Role-Based Access Control
```javascript
const permissions = {
  admin: ['*'],                    // Full access
  principal: ['*'],                // Full access
  teacher: ['students', 'classes', 'attendance', 'grades'],
  parent: ['students', 'attendance', 'grades'],
  student: ['attendance', 'grades']
}
```

### 2. Data Encryption

#### Sensitive Field Encryption
```javascript
// Encrypt sensitive data before storage
const encryptedMedicalInfo = encryptSensitiveData(medicalInfo)
const encryptedEmergencyContact = encryptSensitiveData(emergencyContact)
```

#### Audit Log Encryption
```javascript
// Encrypt audit log values
const auditLog = {
  oldValues: encryptSensitiveData(JSON.stringify(oldValues)),
  newValues: encryptSensitiveData(JSON.stringify(newValues))
}
```

### 3. Input Validation

#### MongoDB Injection Prevention
```javascript
// Sanitize all user inputs
const sanitizedQuery = sanitizeMongoQuery(userInput)
```

#### XSS Prevention
```javascript
// Sanitize HTML content
const sanitizedContent = sanitizeInput(userContent)
```

## Scalability Strategy

### 1. Multi-Tenancy

#### School-Based Sharding
- All collections include `schoolId` field
- Queries always filtered by `schoolId`
- Horizontal scaling by school distribution

#### Database Partitioning
```javascript
// Partition strategy by school size
const partitionStrategy = {
  small: { maxStudents: 500, partitionSize: 1000 },
  medium: { maxStudents: 2000, partitionSize: 5000 },
  large: { maxStudents: 10000, partitionSize: 20000 }
}
```

### 2. Performance Scaling

#### Read Replicas
- Primary database for writes
- Read replicas for dashboard queries
- Geographic distribution for global access

#### Connection Pooling
```javascript
const connectionOptions = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  bufferMaxEntries: 0
}
```

### 3. Data Archiving

#### Historical Data Management
```javascript
// Archive old attendance records
const archiveStrategy = {
  attendance: { keepDays: 365, archiveAfter: 90 },
  grades: { keepYears: 7, archiveAfter: 2 },
  auditLogs: { keepDays: 2555, archiveAfter: 365 } // 7 years
}
```

## Compliance and Privacy

### 1. FERPA Compliance
- Student data encryption at rest
- Access logging and audit trails
- Parent consent tracking
- Data retention policies

### 2. COPPA Compliance
- Age verification for student accounts
- Parental consent for data collection
- Limited data collection for minors
- Secure data transmission

### 3. GDPR Compliance
- Right to data portability
- Right to data deletion
- Data processing consent
- Privacy by design

## Monitoring and Maintenance

### 1. Performance Monitoring
- Query execution time tracking
- Index usage analysis
- Connection pool monitoring
- Memory usage optimization

### 2. Security Monitoring
- Failed login attempt tracking
- Unauthorized access detection
- Data breach prevention
- Regular security audits

### 3. Backup and Recovery
- Daily automated backups
- Point-in-time recovery
- Cross-region backup replication
- Disaster recovery procedures

## Future Extensibility

### 1. Feature Additions
- Online examination system
- Fee management module
- Parent portal enhancements
- Mobile app synchronization
- Analytics and reporting

### 2. Integration Capabilities
- Third-party LMS integration
- Payment gateway integration
- Communication platform integration
- Assessment tool integration

### 3. Scalability Enhancements
- Microservices architecture
- Event-driven architecture
- Real-time data synchronization
- Advanced caching strategies

This database design provides a solid foundation for the EduConnect StudentTracker platform, ensuring fast performance, secure data handling, and scalable architecture for future growth.
