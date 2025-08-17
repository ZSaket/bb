const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

router.get('/airtable-url', authController.getAuthUrl);
router.post('/callback', authController.handleCallback);
router.get('/me', auth, authController.getCurrentUser);

module.exports = router;