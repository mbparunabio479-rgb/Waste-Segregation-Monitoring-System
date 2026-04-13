const router = require('express').Router();
const { checkIn, checkOut, getMyProfile, getCheckInHistory } = require('../controllers/workerController');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

router.get('/me', auth, roleGuard('worker'), getMyProfile);
router.post('/checkin', auth, roleGuard('worker'), checkIn);
router.post('/checkout', auth, roleGuard('worker'), checkOut);
router.get('/checkins', auth, roleGuard('worker'), getCheckInHistory);

module.exports = router;
