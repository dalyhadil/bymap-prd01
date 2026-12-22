const express = require('express');
const router = express.Router();

const { makeDecision } = require('../controllers/moderationController');
const { authenticate, authorize } = require('../middleware/auth');

router.patch(
    '/:id/decision',
    authenticate,
    authorize('admin', 'moderator'),
    makeDecision
);

module.exports = router;
