const router = require('express').Router();
const { getCitizenByID, getMyProfile, getCollectionHistory, getQRData } = require('../controllers/citizenController');
const { redeemPublicTransport } = require('../controllers/redemptionController');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

router.get('/me', auth, roleGuard('citizen'), getMyProfile);
router.get('/me/history', auth, roleGuard('citizen'), getCollectionHistory);
router.get('/me/qr', auth, roleGuard('citizen'), getQRData);
router.get('/:citizenID', auth, roleGuard('worker', 'admin'), getCitizenByID);
router.post('/redeem-transport', auth, roleGuard('citizen'), redeemPublicTransport);

module.exports = router;
