const Question = require('../models/Question');
const Test = require('../models/Test');

// Add questions to a test
exports.addQuestionToTest = async (req, res) => {
    const { questionText, options, correctOption, points } = req.body;
    const { testId } = req.params;

    // Basic validation for required fields
    if (!questionText || !options || correctOption === undefined || options.length < 2) {
        return res.status(400).json({ error: 'Invalid question data. Please provide a question text, at least two options, and a valid correct option index.' });
    }

    try {
        // Check if the test exists
        const test = await Test.findById(testId);
        if (!test) {
            return res.status(404).json({ error: 'Test not found' });
        }

        // Validate that the correctOption is within the range of options array
        if (correctOption < 0 || correctOption >= options.length) {
            return res.status(400).json({ error: 'Invalid correct option index.' });
        }

        const newQuestion = new Question({
            testId,
            questionText,
            options,
            correctOption,
            points
        });

        const savedQuestion = await newQuestion.save();

        // Add the question to the test
        test.questions.push(savedQuestion._id);
        await test.save();

        res.status(201).json(savedQuestion);
    } catch (error) {
        res.status(500).json({ error: 'Failed to add question' });
    }
};

exports.getQuestionsByTestId = async (req, res) => {
    const { testId } = req.params;

    try {
        const test = await Test.findById(testId).populate('questions');
        if (!test) return res.status(404).json({ error: 'Test not found' });

        res.json(test.questions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve questions' });
    }
};