require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const mongoose = require('mongoose');
const path = require('path');
const authRoutes = require('./routes/auth');
const testRoutes = require('./routes/test');
const questionRoutes = require('./routes/question');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');

// Initialize Express
const app = express();

if (!process.env.JWT_SECRET) {
    console.error("Invalid JWT Secret provided");
    process.exit(1); // Exit the process if JWT_SECRET is not defined
  }

// Middleware
app.use(express.json());
app.use(bodyParser.json());
app.use(cookieParser());

app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api', authRoutes);            
app.use('/api/test', testRoutes);  
app.use('/api/questions', questionRoutes); 

connectDB();

// Global error handler middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});

const PORT = process.env.PORT || 1000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


