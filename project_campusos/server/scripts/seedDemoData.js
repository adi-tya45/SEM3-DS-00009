require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Opportunity = require('../models/Opportunity');
const Issue = require('../models/Issue');
const Alert = require('../models/Alert');
const LiveStatus = require('../models/LiveStatus');

const seedDemoData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for demo seeding...');

    // Clean non-superadmin collections for a fresh, deterministic demo state
    await Promise.all([
      User.deleteMany({ role: { $ne: 'superadmin' } }),
      Assignment.deleteMany({}),
      Submission.deleteMany({}),
      Quiz.deleteMany({}),
      QuizAttempt.deleteMany({}),
      Event.deleteMany({}),
      Registration.deleteMany({}),
      Opportunity.deleteMany({}),
      Issue.deleteMany({}),
      Alert.deleteMany({}),
      LiveStatus.deleteMany({}),
    ]);

    const salt = await bcrypt.genSalt(10);
    const facultyPass = await bcrypt.hash('Faculty@123', salt);
    const studentPass = await bcrypt.hash('Student@123', salt);

    const [approvedFaculty, pendingFaculty, student1, student2] = await User.create([
      {
        name: 'Dr. Meera Nair',
        email: 'faculty@campusos.edu',
        password: facultyPass,
        role: 'faculty',
        status: 'approved',
        department: 'CSE-DS',
      },
      {
        name: 'Prof. Vikram Rao',
        email: 'pending.faculty@campusos.edu',
        password: facultyPass,
        role: 'faculty',
        status: 'pending',
        department: 'CSE-DS',
      },
      {
        name: 'Aarav Sharma',
        email: 'aarav@campusos.edu',
        password: studentPass,
        role: 'student',
        status: 'approved',
        rollNo: '23CS045',
        department: 'CSE-DS',
        skills: ['React', 'Node.js', 'MongoDB'],
        badges: ['Early Adopter', 'Hackathon Finalist'],
      },
      {
        name: 'Priya Verma',
        email: 'priya@campusos.edu',
        password: studentPass,
        role: 'student',
        status: 'approved',
        rollNo: '23CS072',
        department: 'CSE-DS',
        skills: ['Python', 'Machine Learning', 'UI/UX'],
        badges: ['Dean List 2026'],
      },
    ]);

    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    await Assignment.create([
      {
        title: 'REST API Design & RBAC Lab',
        description: 'Build an Express + MongoDB REST API with JWT and 3-tier RBAC middleware.',
        subject: 'Web Engineering',
        deadline: new Date(now + 4 * day),
        maxMarks: 100,
        createdBy: approvedFaculty._id,
      },
      {
        title: 'B+ Tree Indexing Report',
        description: 'Compare query latency with and without composite indexes on 100k records.',
        subject: 'DBMS',
        deadline: new Date(now + 7 * day),
        maxMarks: 50,
        createdBy: approvedFaculty._id,
      },
    ]);

    await Quiz.create({
      title: 'DBMS Normalization & Transactions Quiz',
      subject: 'DBMS',
      durationMinutes: 10,
      activeFrom: new Date(now - 60 * 60 * 1000),
      activeUntil: new Date(now + 7 * day),
      createdBy: approvedFaculty._id,
      questions: [
        {
          question: 'Which normal form eliminates transitive dependencies?',
          options: ['1NF', '2NF', '3NF', '4NF'],
          correctIndex: 2,
        },
        {
          question: 'What does the "I" in ACID stand for?',
          options: ['Integrity', 'Isolation', 'Indexing', 'Immutability'],
          correctIndex: 1,
        },
        {
          question: 'Which MongoDB method updates a document and returns the updated version?',
          options: ['updateOne', 'findOneAndUpdate', 'insertOne', 'aggregate'],
          correctIndex: 1,
        },
      ],
    });

    const events = await Event.create([
      {
        title: 'CampusOS Winter Hackathon 2026',
        description: '24-hour product engineering hackathon focused on campus automation.',
        type: 'hackathon',
        date: new Date(now + 5 * day),
        venue: 'Main Auditorium',
        isPaid: true,
        price: 199,
        createdBy: approvedFaculty._id,
      },
      {
        title: 'Full-Stack MERN Workshop',
        description: 'Hands-on session covering React, Tailwind, Express, and MongoDB.',
        type: 'workshop',
        date: new Date(now + 2 * day),
        venue: 'Seminar Hall B',
        isPaid: false,
        price: 0,
        createdBy: approvedFaculty._id,
      },
      {
        title: 'AI & Data Science Colloquium',
        description: 'Industry guest talk on production LLM evaluation and retrieval.',
        type: 'event',
        date: new Date(now + 3 * day),
        venue: 'Innovation Center',
        isPaid: false,
        price: 0,
        createdBy: approvedFaculty._id,
      },
    ]);

    await Opportunity.create([
      {
        title: 'Team Nova — Winter Hackathon',
        description: 'Looking for a backend/ML teammate for the 24-hour hackathon.',
        eventId: events[0]._id,
        requiredSkills: ['Node.js', 'Python', 'MongoDB'],
        maxTeamSize: 4,
        members: [student1._id],
        deadline: new Date(now + 4 * day),
        createdBy: student1._id,
      },
      {
        title: 'Smart Campus IoT Squad',
        description: 'Building real-time occupancy sensors for Library & Cafeteria.',
        requiredSkills: ['React', 'IoT', 'UI/UX'],
        maxTeamSize: 3,
        members: [student2._id],
        deadline: new Date(now + 6 * day),
        createdBy: student2._id,
      },
    ]);

    await Issue.create([
      {
        title: 'Lab 3 WiFi Intermittent Drops',
        category: 'IT/WiFi',
        description: 'Packet loss on 5GHz AP in CS Lab 3 during afternoon sessions.',
        reportedBy: student1._id,
        status: 'in-progress',
        history: [
          {
            status: 'open',
            note: 'Issue reported by student',
            updatedBy: student1._id,
            timestamp: new Date(now - 2 * day),
          },
          {
            status: 'in-progress',
            note: 'IT team inspecting access point firmware',
            updatedBy: approvedFaculty._id,
            timestamp: new Date(now - day),
          },
        ],
      },
      {
        title: 'Projector Bulb Dim in Room 204',
        category: 'Infrastructure',
        description: 'Display is barely visible from the back rows.',
        reportedBy: student2._id,
        status: 'open',
        history: [
          {
            status: 'open',
            note: 'Issue reported by student',
            updatedBy: student2._id,
            timestamp: new Date(now - 3 * 60 * 60 * 1000),
          },
        ],
      },
    ]);

    await LiveStatus.create([
      { location: 'Library', occupancyPercent: 46, updatedAt: new Date() },
      { location: 'Cafeteria', occupancyPercent: 78, updatedAt: new Date() },
    ]);

    console.log('Demo data seeded successfully!');
    console.log('Credentials:');
    console.log('  Super Admin: admin@campusos.edu / SuperAdmin@123');
    console.log('  Faculty (Approved): faculty@campusos.edu / Faculty@123');
    console.log('  Faculty (Pending):  pending.faculty@campusos.edu / Faculty@123');
    console.log('  Student 1: aarav@campusos.edu / Student@123');
    console.log('  Student 2: priya@campusos.edu / Student@123');
    process.exit(0);
  } catch (error) {
    console.error('Demo seeding failed:', error.message);
    process.exit(1);
  }
};

seedDemoData();
