/**
 * Admin Routes
 * Endpoints for admin dashboard metrics and real-time fleet overview.
 */

const express = require('express');
const { getAdminStats, getLiveFleet } = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(authorizeRoles('admin'));

router.get('/stats', getAdminStats);
router.get('/live-fleet', getLiveFleet);

module.exports = router;
