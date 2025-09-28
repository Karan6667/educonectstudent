# 🚀 EduConnect – StudentTracker Database Challenge

## Background

EduConnect is a startup that helps schools, coaching centers, and educational NGOs manage student data, track progress, and simplify admin tasks. However, their current system faces major issues:

* Login times are **25–40 seconds** on both web and mobile
* **Database is poorly designed**, making data loading slow
* Adding **new features breaks existing functionality**
* **Sensitive student & parent data is not secure**

The company needs a **future-ready, fast, and secure system**.

---

## Your Task

You are required to **design the database for StudentTracker**, a simplified version of EduConnect.

### 1. Database Design

Your system must handle:

* **Schools** - Multiple educational institutions
* **Users** - Teachers, principals, admin staff with different roles
* **Students** - Individual student records and profiles
* **Classes** - Subjects, grades, academic years
* **Attendance** - Daily attendance records
* **Grades** - Tests, assignments, report cards
* **Parents** - Contact information and communication records

#### 💡 Scalability Requirements:

* Each school: **500–10,000 students**
* Each school: **20–100 classes**
* Daily attendance: **1,000–15,000 records per school**
* Starting with **50 schools**, scaling to **500+ schools**

#### Deliverables for Database Design:

* Database **ER diagram** with all tables and relationships
* Table definitions with **columns, primary keys, foreign keys**
* Performance strategy (**indexes, caching, query optimization**)
* Security strategy (**data isolation, encryption, permissions**)

---

### 2. Fast Login & Dashboard Loading

* Login must take **under 5 seconds**
* Teacher dashboards should load **immediately**
* Parent mobile app should **sync data quickly**

#### Explain:

* How you reduce database calls at login
* Caching or session strategies you propose
* Database optimization techniques for dashboard loading

---

### 3. Data Security & Privacy

Educational data is **extremely sensitive**. Address:

* Ensuring one school's data is **invisible** to others
* Secure storage for **student & parent personal info**
* **Role-based access control** (e.g., principal vs teacher vs admin)
* Audit logs: **who accessed what data**
* Compliance with **student privacy laws** (FERPA, COPPA, GDPR)

---

## Deliverables

### 1. Database Design Document
* ER diagram + schema details
* Indexing & performance notes
* Security mechanisms
* Scalability considerations

### 2. Video Explanation (5–10 minutes)
* Why you designed the DB this way
* How your design scales (50 → 500+ schools)
* How login stays <5 seconds
* How student data stays safe
* How new features (online exams, fees, parent portal) can be added easily

---

## Evaluation Criteria

* **Database Design (35%)**: Clear, scalable, future-ready architecture
* **Performance (25%)**: Fast login & data loading strategies
* **Security (25%)**: Strong protection & data isolation
* **Video Clarity (15%)**: Explains decisions and reasoning well

### Detailed Rubric:

#### Database Design (35%)
- **Excellent (90-100%)**: Comprehensive ER diagram, well-normalized tables, clear relationships, future-ready design
- **Good (70-89%)**: Good ER diagram, mostly normalized, some relationships unclear
- **Fair (50-69%)**: Basic ER diagram, some normalization issues, missing relationships
- **Poor (0-49%)**: Incomplete or incorrect ER diagram, poor normalization

#### Performance (25%)
- **Excellent (90-100%)**: Clear indexing strategy, caching approach, query optimization
- **Good (70-89%)**: Some indexing mentioned, basic caching strategy
- **Fair (50-69%)**: Limited performance considerations
- **Poor (0-49%)**: No performance strategy

#### Security (25%)
- **Excellent (90-100%)**: Comprehensive security strategy, data isolation, encryption, audit logs
- **Good (70-89%)**: Good security measures, some gaps
- **Fair (50-69%)**: Basic security considerations
- **Poor (0-49%)**: Minimal or no security strategy

#### Video Clarity (15%)
- **Excellent (90-100%)**: Clear explanation, good reasoning, covers all aspects
- **Good (70-89%)**: Mostly clear, covers most aspects
- **Fair (50-69%)**: Somewhat clear, missing some explanations
- **Poor (0-49%)**: Unclear or incomplete explanation

---

## Submission Requirements

### 📂 Submission Format
Share a **Google Drive folder link** containing:

1. **Database_Design.pdf** - ER diagram and schema documentation
2. **Performance_Strategy.pdf** - Indexing, caching, and optimization notes
3. **Security_Strategy.pdf** - Security measures and compliance notes
4. **Video_Explanation.mp4** - 5-10 minute explanation video

### 📅 Timeline
- **Assignment Release**: Today
- **Deadline**: **27th September 2025, 9 PM ADT**
- **Duration**: 3 days

### 📋 Submission Checklist
- [ ] ER diagram with all tables and relationships
- [ ] Complete table definitions (columns, PKs, FKs)
- [ ] Performance optimization strategy
- [ ] Security and privacy measures
- [ ] Video explanation covering all requirements
- [ ] All files properly named and organized

---

## Additional Notes

### Technology Stack
- Use any database system (MySQL, PostgreSQL, MongoDB, etc.)
- Document your choice and reasoning
- Consider both SQL and NoSQL approaches

### Future Features to Consider
Your design should be extensible for:
- Online examination system
- Fee management
- Parent portal with real-time notifications
- Mobile app synchronization
- Analytics and reporting dashboard

### Questions?
If you have any questions about the requirements, please ask within the first 24 hours of receiving this assignment.

---

**Good luck! We're excited to see your database design skills in action! 🎓**
