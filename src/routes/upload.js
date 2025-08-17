const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const auth = require('../middleware/auth');

router.post('/', auth, uploadController.uploadSingle, uploadController.handleUpload);

module.exports = router;