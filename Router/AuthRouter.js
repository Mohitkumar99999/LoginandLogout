const router = require('express').Router();
const ensureAuthenticated = require('../middleware/Auth');

const { signup, login, logout, updatePassword, updateProfile} = require('../Controller/AuthController');

router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);

router.put('/update-password', ensureAuthenticated, updatePassword);
router.put('/update-profile', ensureAuthenticated, updateProfile);

module.exports = router;

