const express = require('express');
const router = express.Router();
const { sendMessage, getMessages, markAsRead, getUnreadCounts } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, sendMessage);
router.get('/unread', protect, getUnreadCounts);
router.get('/:userId', protect, getMessages);
router.put('/read/:senderId', protect, markAsRead);

module.exports = router;
