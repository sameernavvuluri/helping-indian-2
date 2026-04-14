const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { startChat, getMyChats, getChatsForRequest, getChatMessages } = require('../controllers/chatController');

router.post('/:requestId', auth, startChat);          // Helper starts/resumes a chat
router.get('/request/:requestId', auth, getChatsForRequest); // Seeker sees who reached out
router.get('/', auth, getMyChats);
router.get('/:chatId/messages', auth, getChatMessages);

module.exports = router;
