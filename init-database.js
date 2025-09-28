const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://karang:karan003@cluster0.vyavkpz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const MONGODB_DB = process.env.MONGODB_DB || "studenttracker";

async function initializeDatabase() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db(MONGODB_DB);
    
    // Create collections with validation schemas
    await createCollections(db);
    
    // Create indexes for performance
    await createIndexes(db);
    
    // Insert sample data
    await insertSampleData(db);
    
    console.log('Database initialization completed successfully!');
    
  } catch (error) {
    console.error('Database initialization failed:', error);
  } finally {
    await client.close();
  }
}

async function createCollections(db) {
  console.log('Creating collections...');
  
  const collections = ['schools', 'users', 'students', 'classes', 'attendance', 'grades', 'auditLogs'];
  
  for (const collectionName of collections) {
    try {
      await db.createCollection(collectionName);
      console.log(`✅ Created collection: ${collectionName}`);
    } catch (error) {
      if (error.code === 48) { // NamespaceExists
        console.log(`⚠️  Collection already exists: ${collectionName}`);
      } else {
        console.error(`❌ Error creating collection ${collectionName}:`, error.message);
      }
    }
  }

  console.log('Collections setup completed');
}

async function createIndexes(db) {
  console.log('Creating indexes...');
  
  // Schools indexes
  await db.collection('schools').createIndex({ code: 1 }, { unique: true });
  await db.collection('schools').createIndex({ subscriptionPlan: 1 });
  
  // Users indexes
  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('users').createIndex({ schoolId: 1, role: 1 });
  await db.collection('users').createIndex({ sessionToken: 1, sessionExpires: 1 });
  await db.collection('users').createIndex({ schoolId: 1, isActive: 1 });
  
  // Students indexes
  await db.collection('students').createIndex({ schoolId: 1, studentId: 1 }, { unique: true });
  await db.collection('students').createIndex({ schoolId: 1, classId: 1 });
  await db.collection('students').createIndex({ parentId: 1 });
  await db.collection('students').createIndex({ schoolId: 1, gradeLevel: 1 });
  await db.collection('students').createIndex({ schoolId: 1, isActive: 1 });
  
  // Classes indexes
  await db.collection('classes').createIndex({ schoolId: 1, teacherId: 1 });
  await db.collection('classes').createIndex({ schoolId: 1, gradeLevel: 1 });
  await db.collection('classes').createIndex({ schoolId: 1, academicYear: 1 });
  await db.collection('classes').createIndex({ schoolId: 1, isActive: 1 });
  
  // Attendance indexes (compound for performance)
  await db.collection('attendance').createIndex({ schoolId: 1, date: -1 });
  await db.collection('attendance').createIndex({ studentId: 1, date: -1 });
  await db.collection('attendance').createIndex({ classId: 1, date: -1 });
  await db.collection('attendance').createIndex({ schoolId: 1, studentId: 1, date: -1 });
  await db.collection('attendance').createIndex({ schoolId: 1, classId: 1, date: -1 });
  
  // Grades indexes
  await db.collection('grades').createIndex({ studentId: 1, dateAssigned: -1 });
  await db.collection('grades').createIndex({ classId: 1, dateAssigned: -1 });
  await db.collection('grades').createIndex({ schoolId: 1, studentId: 1 });
  await db.collection('grades').createIndex({ schoolId: 1, classId: 1 });
  await db.collection('grades').createIndex({ teacherId: 1, dateGraded: -1 });
  
  // Audit logs indexes
  await db.collection('auditLogs').createIndex({ schoolId: 1, createdAt: -1 });
  await db.collection('auditLogs').createIndex({ userId: 1, createdAt: -1 });
  await db.collection('auditLogs').createIndex({ action: 1, createdAt: -1 });
  
  console.log('Indexes created successfully');
}

async function insertSampleData(db) {
  console.log('Inserting sample data...');
  
  const bcrypt = require('bcryptjs');
  const now = new Date();
  
  // Check if sample data already exists
  const existingSchool = await db.collection('schools').findOne({ code: "DEMO001" });
  if (existingSchool) {
    console.log('✅ Sample data already exists, skipping insertion');
    console.log('\nDemo Credentials:');
    console.log('Admin: admin@demo-school.edu / admin123');
    console.log('Principal: principal@demo-school.edu / principal123');
    console.log('Teacher: teacher@demo.com / password123');
    console.log('Parent: parent@demo.com / password123');
    return;
  }
  
  // Create sample school
  const school = {
    name: "Demo Elementary School",
    code: "DEMO001",
    address: "123 Education Street, Learning City, LC 12345",
    phone: "+1-555-0123",
    email: "admin@demo-school.edu",
    subscriptionPlan: "premium",
    maxStudents: 1000,
    createdAt: now,
    updatedAt: now
  };
  
  const schoolResult = await db.collection('schools').insertOne(school);
  const schoolId = schoolResult.insertedId.toString();
  
  // Create sample users
  const users = [
    {
      schoolId,
      email: "admin@demo-school.edu",
      passwordHash: await bcrypt.hash("admin123", 12),
      firstName: "School",
      lastName: "Administrator",
      role: "admin",
      phone: "+1-555-0124",
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      schoolId,
      email: "principal@demo-school.edu",
      passwordHash: await bcrypt.hash("principal123", 12),
      firstName: "Jane",
      lastName: "Principal",
      role: "principal",
      phone: "+1-555-0125",
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      schoolId,
      email: "teacher@demo.com",
      passwordHash: await bcrypt.hash("password123", 12),
      firstName: "John",
      lastName: "Teacher",
      role: "teacher",
      phone: "+1-555-0126",
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      schoolId,
      email: "parent@demo.com",
      passwordHash: await bcrypt.hash("password123", 12),
      firstName: "Mary",
      lastName: "Parent",
      role: "parent",
      phone: "+1-555-0127",
      isActive: true,
      createdAt: now,
      updatedAt: now
    }
  ];
  
  const userResults = await db.collection('users').insertMany(users);
  const userIds = Object.values(userResults.insertedIds).map(id => id.toString());
  const [adminId, principalId, teacherId, parentId] = userIds;
  
  // Create sample classes
  const classes = [
    {
      schoolId,
      name: "Mathematics 101",
      gradeLevel: 5,
      teacherId,
      subject: "Mathematics",
      roomNumber: "A101",
      maxCapacity: 30,
      academicYear: "2024-2025",
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      schoolId,
      name: "Science 101",
      gradeLevel: 5,
      teacherId,
      subject: "Science",
      roomNumber: "A102",
      maxCapacity: 25,
      academicYear: "2024-2025",
      isActive: true,
      createdAt: now,
      updatedAt: now
    }
  ];
  
  const classResults = await db.collection('classes').insertMany(classes);
  const classIds = Object.values(classResults.insertedIds).map(id => id.toString());
  
  // Create sample students
  const students = [
    {
      schoolId,
      studentId: "STU001",
      firstName: "Alice",
      lastName: "Johnson",
      dateOfBirth: new Date("2010-05-15"),
      gradeLevel: 5,
      classId: classIds[0],
      parentId,
      address: "456 Student Lane, Learning City, LC 12345",
      emergencyContact: "+1-555-0128",
      enrollmentDate: now,
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      schoolId,
      studentId: "STU002",
      firstName: "Bob",
      lastName: "Smith",
      dateOfBirth: new Date("2010-08-22"),
      gradeLevel: 5,
      classId: classIds[0],
      parentId,
      address: "789 Learning Ave, Learning City, LC 12345",
      emergencyContact: "+1-555-0129",
      enrollmentDate: now,
      isActive: true,
      createdAt: now,
      updatedAt: now
    }
  ];
  
  const studentResults = await db.collection('students').insertMany(students);
  const studentIds = Object.values(studentResults.insertedIds).map(id => id.toString());
  
  // Create sample attendance records
  const attendanceRecords = [];
  const today = new Date();
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    studentIds.forEach(studentId => {
      const statuses = ['present', 'absent', 'late', 'excused'];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      
      attendanceRecords.push({
        schoolId,
        studentId,
        classId: classIds[0],
        date,
        status,
        markedBy: teacherId,
        notes: status === 'late' ? 'Arrived 10 minutes late' : undefined,
        createdAt: now
      });
    });
  }
  
  await db.collection('attendance').insertMany(attendanceRecords);
  
  // Create sample grades
  const grades = [
    {
      schoolId,
      studentId: studentIds[0],
      classId: classIds[0],
      assignmentName: "Math Quiz 1",
      gradeValue: 85,
      maxPoints: 100,
      gradeType: "quiz",
      dateAssigned: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
      dateDue: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
      dateGraded: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
      teacherId,
      comments: "Good work! Practice more on fractions.",
      createdAt: now,
      updatedAt: now
    },
    {
      schoolId,
      studentId: studentIds[1],
      classId: classIds[0],
      assignmentName: "Math Quiz 1",
      gradeValue: 92,
      maxPoints: 100,
      gradeType: "quiz",
      dateAssigned: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
      dateDue: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
      dateGraded: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
      teacherId,
      comments: "Excellent work!",
      createdAt: now,
      updatedAt: now
    }
  ];
  
  await db.collection('grades').insertMany(grades);
  
  console.log('Sample data inserted successfully');
  console.log('\nDemo Credentials:');
  console.log('Admin: admin@demo-school.edu / admin123');
  console.log('Principal: principal@demo-school.edu / principal123');
  console.log('Teacher: teacher@demo.com / password123');
  console.log('Parent: parent@demo.com / password123');
}

// Run the initialization
if (require.main === module) {
  initializeDatabase().catch(console.error);
}

module.exports = { initializeDatabase };
