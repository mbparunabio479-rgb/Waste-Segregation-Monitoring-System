const router = require('express').Router();
const { registerCitizen, registerWorker, registerAdmin, login, getMe } = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post('/register/citizen', registerCitizen);
router.post('/register/worker', registerWorker);
router.post('/register/admin', registerAdmin);
router.post('/login', login);
router.get('/me', auth, getMe);

module.exports = router;
