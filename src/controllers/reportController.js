const Report = require('../models/Report');
const Post = require('../models/Post');
require('../models/User');
require('../models/City');

async function getReports(req, res) {
    try {
        const { status, reason, city } = req.query;

        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

        const filter = {};

        if (status) filter.status = status;
        if (reason) filter.reason = reason;

        if (city) {
            const posts = await Post.find({ city }).select('_id');
            filter.post = { $in: posts.map(post => post._id) };
        }

        const [reports, total] = await Promise.all([
            Report.find(filter)
                .populate({
                    path: 'post',
                    populate: [
                        { path: 'author', select: 'name email' },
                        { path: 'city', select: 'name' }
                    ]
                })
                .populate('reporter', 'name email')
                .sort({ createdAt: 1 })
                .skip((page - 1) * limit)
                .limit(limit),

            Report.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            reports,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve reports'
        });
    }
}

async function getReportById(req, res) {
    try {
        const report = await Report.findById(req.params.id)
            .populate('reporter', 'name email')
            .populate({
                path: 'post',
                populate: [
                    { path: 'author', select: 'name email' },
                    { path: 'city', select: 'name' }
                ]
            });

        if (!report) {
            return res.status(404).json({
                success: false,
                message: 'Report not found'
            });
        }

        return res.status(200).json({
            success: true,
            report
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve report'
        });
    }
}

module.exports = { getReports, getReportById };

