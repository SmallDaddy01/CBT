const express = require('express');
const { createTest, getTestById, getAllTests, submitTest, getTestResult } = require('../controllers/testController');
const { protect, instructorProtect } = require('../middleware/authMiddleware');
const router = express.Router();


// Routes for test-related actions
router.post('/create', protect, instructorProtect, createTest); // Create a test (Instructor only)
router.get('/', protect, getAllTests); // Get all tests
router.get('/:testId', protect, getTestById); // Get test details by ID
router.post('/:testId/submit', protect, submitTest); // Submit a test
router.get('/:testId/result', protect, getTestResult);


module.exports = router;
