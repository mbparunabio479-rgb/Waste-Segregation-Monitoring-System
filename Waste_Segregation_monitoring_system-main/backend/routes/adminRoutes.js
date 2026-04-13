const router = require('express').Router();
const { wardSegregation, weeklyTrend, topCitizens, violationReports, dashboardSummary } = require('../controllers/adminController');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

router.get('/summary', auth, roleGuard('admin'), dashboardSummary);
router.get('/wards', auth, roleGuard('admin'), wardSegregation);
router.get('/trend', auth, roleGuard('admin'), weeklyTrend);
router.get('/top-citizens', auth, roleGuard('admin'), topCitizens);
router.get('/violations', auth, roleGuard('admin'), violationReports);

module.exports = router;
