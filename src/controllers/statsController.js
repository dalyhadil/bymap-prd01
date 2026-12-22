const Report = require('../models/Report');

async function getStats(req, res) {
    try {
        const [receivedByDay, handledByDay, receivedByCity, handlingTime] =
            await Promise.all([
                Report.aggregate([
                    {
                        $group: {
                            _id: {
                                year: { $year: '$createdAt' },
                                month: { $month: '$createdAt' },
                                day: { $dayOfMonth: '$createdAt' }
                            },
                            count: { $sum: 1 }
                        }
                    },
                    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
                ]),

                Report.aggregate([
                    {
                        $match: {
                            status: { $in: ['reviewed', 'dismissed'] },
                            decidedAt: { $ne: null }
                        }
                    },
                    {
                        $group: {
                            _id: {
                                year: { $year: '$decidedAt' },
                                month: { $month: '$decidedAt' },
                                day: { $dayOfMonth: '$decidedAt' }
                            },
                            count: { $sum: 1 }
                        }
                    },
                    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
                ]),

                Report.aggregate([
                    {
                        $lookup: {
                            from: 'posts',
                            localField: 'post',
                            foreignField: '_id',
                            as: 'post'
                        }
                    },
                    { $unwind: '$post' },
                    {
                        $lookup: {
                            from: 'cities',
                            localField: 'post.city',
                            foreignField: '_id',
                            as: 'city'
                        }
                    },
                    { $unwind: '$city' },
                    {
                        $group: {
                            _id: '$city.name',
                            received: { $sum: 1 },
                            handled: {
                                $sum: {
                                    $cond: [
                                        { $in: ['$status', ['reviewed', 'dismissed']] },
                                        1,
                                        0
                                    ]
                                }
                            }
                        }
                    },
                    { $sort: { received: -1 } }
                ]),

                Report.aggregate([
                    {
                        $match: {
                            decidedAt: { $ne: null },
                            status: { $in: ['reviewed', 'dismissed'] }
                        }
                    },
                    {
                        $project: {
                            duration: {
                                $subtract: ['$decidedAt', '$createdAt']
                            }
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            averageMilliseconds: { $avg: '$duration' }
                        }
                    }
                ])
            ]);

        const averageMilliseconds =
            handlingTime[0]?.averageMilliseconds || 0;

        res.status(200).json({
            success: true,
            data: {
                receivedByDay,
                handledByDay,
                receivedByCity,
                averageHandlingTimeHours:
                    Math.round(averageMilliseconds / 3600000 * 100) / 100
            }
        });
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve statistics'
        });
    }
}

module.exports = { getStats };
