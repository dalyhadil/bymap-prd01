const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { getStats } = require('../controllers/statsController');

const router = express.Router();

router.get('/', authenticate, authorize('admin', 'moderator'), getStats);

module.exports = router;
