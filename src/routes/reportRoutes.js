const express = require('express');
const router = express.Router();

const {
    getReports,
    getReportById
} = require('../controllers/reportController');

const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, authorize('admin', 'moderator'), getReports);
router.get('/:id', authenticate, authorize('admin', 'moderator'), getReportById);

module.exports = router;
