const express = require('express');
const { protect, instructorProtect } = require('../middleware/authMiddleware');
const { addQuestionToTest, getQuestionsByTestId } = require('../controllers/questionController');

const router = express.Router();

// Routes for question-related actions
router.post('/:testId/add', protect, instructorProtect, addQuestionToTest); // Only instructors can add questions
router.get('/:testId', protect, getQuestionsByTestId);
module.exports = router;
