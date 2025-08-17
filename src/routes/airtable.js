const express = require('express');
const router = express.Router();
const airtableController = require('../controllers/airtableController');
const auth = require('../middleware/auth');

router.get('/bases', auth, airtableController.getBases);
router.get('/bases/:baseId/tables', auth, airtableController.getTables);
router.post('/submit', auth, airtableController.submitToAirtable);

module.exports = router;