const Test = require('../models/Test');
const Question = require('../models/Question');

// Create a new test
exports.createTest = async (req, res) => {
    const { title, timeLimit } = req.body;

    try {
        const newTest = new Test({
            title,
            instructor: req.user._id, // Assuming token middleware sets this
            timeLimit,
        });

        const savedTest = await newTest.save();
        res.status(201).json(savedTest);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create test' });
    }
};

// Get all tests
exports.getAllTests = async (req, res) => {
    try {
        const tests = await Test.find().populate('questions');
        res.json(tests);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve tests' });
    }
};

// Get a test by ID with questions
exports.getTestById = async (req, res) => {
    const { testId } = req.params;

    try {
        const test = await Test.findById(testId).populate('questions');
        if (!test) return res.status(404).json({ error: 'Test not found' });
        res.json(test);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve test' });
    }
};

// Submit a test
exports.submitTest = async (req, res) => {
    const { answers } = req.body; // answers should be an array of { questionId, selectedOption }
    const { testId } = req.params;

    try {
        const test = await Test.findById(testId).populate('questions');
        if (!test) return res.status(404).json({ error: 'Test not found' });

        let totalPoints = 0;
        let score = 0;

        // Validate answers exist and are in the correct format
        if (!Array.isArray(answers) || answers.length === 0) {
            return res.status(400).json({ error: 'Invalid answers provided' });
        }

        test.questions.forEach((question) => {
            totalPoints += question.points; // Make sure Question schema has points
            const userAnswer = answers.find(ans => ans.questionId === question._id.toString());

            // Check if answer exists and if it's correct
            if (userAnswer && userAnswer.selectedOption === question.correctOption) {
                score += question.points; // Assuming Question model has correctOption
            }
        });

        const percentage = (score / totalPoints) * 100;

        res.json({
            totalPoints,
            score,
            percentage,
            message: 'Test submitted successfully',
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to submit test' });
    }
};

exports.getTestResult = async (req, res) => {
    const { testId } = req.params;

    try {
        const test = await Test.findById(testId).populate('questions');
        if (!test) return res.status(404).json({ error: 'Test not found' });

        // Process result logic
        let totalPoints = 0;
        let score = 0;

        test.questions.forEach((question) => {
            totalPoints += question.points;
        });

        const percentage = (score / totalPoints) * 100;

        res.json({
            totalPoints,
            score,
            percentage,
            message: 'Test result fetched successfully',
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch test result' });
    }
};


