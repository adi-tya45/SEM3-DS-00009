const express = require('express');
const mongoose = require('mongoose');

const app = express();
const port = 5000;
const databaseName = 'mt2practical';
const collectionName = 'practical';
const resourcePath = '/practical';
const uri = "mongodb://localhost:27017/";

const seedStudents = [
    { name: 'Aarav Patel', age: 20, course: 'Computer Science' },
    { name: 'Maya Shah', age: 21, course: 'Information Technology' },
    { name: 'Rohan Mehta', age: 19, course: 'Computer Science' },
];

app.use(express.json());

const studentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    age: Number,
    course: String,
});

const Student = mongoose.model('Student', studentSchema, collectionName);

app.get(resourcePath, async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get(`${resourcePath}/:id`, async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json(student);
    } catch (error) {
        res.status(400).json({ message: 'Invalid id' });
    }
});

app.post(resourcePath, async (req, res) => {
    try {
        const student = await Student.create(req.body);
        res.status(201).json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.put(`${resourcePath}/:id`, async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.delete(`${resourcePath}/:id`, async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json({ message: 'Student deleted', student });
    } catch (error) {
        res.status(400).json({ message: 'Invalid id' });
    }
});

async function startServer() {
    await mongoose.connect(uri, { dbName: databaseName });
    console.log(`MongoDB connected -> ${databaseName}.${collectionName}`);

    if (await Student.countDocuments() === 0) {
        await Student.insertMany(seedStudents);
        console.log(`Seeded ${seedStudents.length} student records`);
    }

    app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}${resourcePath}`);
    });
}

startServer().catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exitCode = 1;
});
