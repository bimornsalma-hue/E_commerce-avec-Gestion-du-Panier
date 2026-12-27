const router = require('express').Router();
const auth = require('../controllers/authController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/register', auth.register);
router.post('/login', auth.login);
router.get('/profile', authenticate, auth.getProfile);
router.put('/profile', authenticate, auth.updateProfile);
router.get('/users', authenticate, authorize('admin'), auth.listUsers);

module.exports = router;
