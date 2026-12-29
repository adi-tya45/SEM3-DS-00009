const express = require('express');
const path = require('path');

const app = express();
const port = 3000;
const pagesDirectory = __dirname;

app.get(['/', '/home'], (req, res) => {
    res.sendFile(path.join(pagesDirectory, 'home.html'));
});

app.get('/about', (req, res) => {
    res.sendFile(path.join(pagesDirectory, 'about.html'));
});

app.get('/contact', (req, res) => {
    res.sendFile(path.join(pagesDirectory, 'contact.html'));
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
