const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { logCall, getMyCallHistory } = require('../controllers/callController');

router.post('/log', auth, logCall);
router.get('/history', auth, getMyCallHistory);

module.exports = router;
