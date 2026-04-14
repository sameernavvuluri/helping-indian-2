const express = require('express');
const router = express.Router();
const { createRequest, getRequests, getMyRequests } = require('../controllers/requestController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, createRequest);
router.get('/', getRequests);
router.get('/me', authMiddleware, getMyRequests);

module.exports = router;
