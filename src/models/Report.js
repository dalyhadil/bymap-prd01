const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
        required: true
    },
    reporter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reason: {
        type: String,
        enum: ['spam', 'scam', 'hateful_content', 'other'],
        required: true
    },
    description: {
        type: String,
        trim: true,
        maxlength: 1000
    },
    status: {
        type: String,
        enum: ['pending', 'reviewed', 'dismissed'],
        default: 'pending'
    },
    decision: {
        type: String,
        enum: ['dismiss', 'remove_post', 'warn_author', 'suspend_author'],
        default: null
    },
    decidedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    decidedAt: {
        type: Date,
        default: null
    },
    decisionReason: {
        type: String,
        trim: true,
        default: null
    }
}, {
    timestamps: true
});

reportSchema.index({ status: 1, reason: 1, createdAt: 1 });
reportSchema.index({ post: 1, status: 1 });

module.exports = mongoose.model('Report', reportSchema);
