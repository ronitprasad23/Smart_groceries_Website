const express = require('express');
const router = express.Router();
const { getDashboardStats, getRecentLogins } = require('../controllers/dashboard.controller');

router.get('/stats', getDashboardStats);
router.get('/recent-logins', getRecentLogins);

module.exports = router;
