const router = require('express').Router();
const { scanQR, submitCollection, getCollection, startCollection, simulateCollection } = require('../controllers/collectionController');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

// Session-based workflow
router.post('/start', auth, roleGuard('worker'), startCollection);
router.post('/simulate', auth, roleGuard('worker'), simulateCollection);

// Legacy endpoints
router.post('/scan', auth, roleGuard('worker'), scanQR);
router.post('/submit', auth, roleGuard('worker'), submitCollection);
router.get('/:id', auth, roleGuard('worker', 'admin'), getCollection);

module.exports = router;
