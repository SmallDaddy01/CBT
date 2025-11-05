const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
    testId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Test',
        required: true
    },
    questionText: {
        type: String,
        required: true
    },
    options: [{ type: String, required: true }],
    correctOption: {
        type: Number, // Index of correct option
        required: true
    },
    points: {
        type: Number,
        default: 1
    }
});

module.exports = mongoose.model('Question', QuestionSchema);
