const AuditLog = require('../models/AuditLog');

async function getAuditLogs(req, res) {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

        const [logs, total] = await Promise.all([
            AuditLog.find()
                .populate('actor', 'name email role')
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            AuditLog.countDocuments()
        ]);

        res.status(200).json({
            success: true,
            logs,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve audit logs'
        });
    }
}

module.exports = { getAuditLogs };
