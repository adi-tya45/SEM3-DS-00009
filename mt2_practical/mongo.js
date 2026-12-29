const express = require('express');
const mongoose = require('mongoose');

const app = express();
const port = 5000;
const databaseName = 'test_db';
const collectionName = 'students_test';
const uri = "mongodb://localhost:27017/";



app.use(express.json());

const studentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    age: Number,
    course: String,
});

const Student = mongoose.model('Student', studentSchema, collectionName);

app.get('/students_test', async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/students_test/:id', async (req, res) => {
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

app.post('/students_test', async (req, res) => {
    try {
        const student = await Student.create(req.body);
        res.status(201).json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.put('/students_test/:id', async (req, res) => {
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

app.delete('/students_test/:id', async (req, res) => {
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

    app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}/students_test`);
    });
}

startServer().catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exitCode = 1;
});
