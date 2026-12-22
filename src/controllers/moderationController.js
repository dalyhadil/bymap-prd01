const Report = require('../models/Report');
const Post = require('../models/Post');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

async function makeDecision(req, res) {
    try {
        const { decision, reason } = req.body;
        const { id } = req.params;

        const allowedDecisions = [
            'dismiss',
            'remove_post',
            'warn_author',
            'suspend_author'
        ];

        if (!allowedDecisions.includes(decision)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid moderation decision'
            });
        }

        if (!reason || !reason.trim()) {
            return res.status(400).json({
                success: false,
                message: 'A written reason is required'
            });
        }

        if (decision === 'suspend_author' && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Only administrators can suspend accounts'
            });
        }

        const report = await Report.findById(id);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: 'Report not found'
            });
        }

        if (report.status !== 'pending') {
            return res.status(409).json({
                success: false,
                message: 'This report has already been handled'
            });
        }

        const post = await Post.findById(report.post);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Reported post not found'
            });
        }

        const author = await User.findById(post.author);

        if (!author) {
            return res.status(404).json({
                success: false,
                message: 'Post author not found'
            });
        }

        const before = {
            reportStatus: report.status,
            postStatus: post.status,
            authorActive: author.isActive
        };

        if (decision === 'remove_post') {
            post.status = 'removed';
            await post.save();
        }

        if (decision === 'warn_author') {
            await User.updateOne(
                { _id: author._id },
                { $inc: { warningCount: 1 } },
                { strict: false }
            );
        }

        if (decision === 'suspend_author') {
            author.isActive = false;
            await author.save();
        }

        const reportStatus = decision === 'dismiss'
            ? 'dismissed'
            : 'reviewed';

        await Report.updateMany(
            {
                post: report.post,
                status: 'pending'
            },
            {
                $set: {
                    status: reportStatus,
                    decision,
                    decidedBy: req.user._id,
                    decidedAt: new Date(),
                    decisionReason: reason.trim()
                }
            }
        );

        const after = {
            reportStatus,
            postStatus: post.status,
            authorActive: author.isActive
        };

        await AuditLog.create({
            actor: req.user._id,
            action: decision === 'dismiss'
                ? 'dismiss_report'
                : decision,
            targetType: 'post',
            targetId: post._id,
            reason: reason.trim(),
            before,
            after
        });

        return res.status(200).json({
            success: true,
            message: 'Moderation decision applied successfully',
            decision,
            closedReports: await Report.countDocuments({
                post: report.post,
                status: reportStatus,
                decidedBy: req.user._id
            })
        });

    } catch (error) {
        console.error('Moderation error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to apply moderation decision'
        });
    }
}

module.exports = { makeDecision };
