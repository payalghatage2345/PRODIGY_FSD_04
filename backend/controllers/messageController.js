const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { receiverId, content } = req.body;

    if (!receiverId || !content || !content.trim()) {
      return res.status(400).json({ message: 'Receiver and content are required' });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ message: 'Receiver not found' });
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      content: content.trim(),
    });

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name avatar email')
      .populate('receiver', 'name avatar email');

    // Format sender avatar
    const formatted = {
      ...populatedMessage.toObject(),
      sender: {
        ...populatedMessage.sender.toObject(),
        avatar: populatedMessage.sender.getAvatarUrl
          ? populatedMessage.sender.getAvatarUrl()
          : populatedMessage.sender.avatar,
      },
    };

    // Emit via socket
    const chatId = getChatId(req.user._id.toString(), receiverId);
    req.io.to(chatId).emit('message:receive', formatted);

    res.status(201).json(formatted);
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages between two users
// @route   GET /api/messages/:userId
// @access  Private
const getMessages = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: userId },
        { sender: userId, receiver: req.user._id },
      ],
    })
      .populate('sender', 'name avatar email')
      .populate('receiver', 'name avatar email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const formatted = messages.reverse().map((msg) => {
      const obj = msg.toObject();
      if (obj.sender && obj.sender.avatar === '') {
        obj.sender.avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(obj.sender.name)}&background=6366f1&color=fff&size=128`;
      }
      return obj;
    });

    res.json(formatted);
  } catch (error) {
    next(error);
  }
};

// @desc    Mark messages as read
// @route   PUT /api/messages/read/:senderId
// @access  Private
const markAsRead = async (req, res, next) => {
  try {
    const { senderId } = req.params;

    await Message.updateMany(
      { sender: senderId, receiver: req.user._id, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    const chatId = getChatId(req.user._id.toString(), senderId);
    req.io.to(chatId).emit('messages:read', { chatId, userId: req.user._id });

    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get unread message counts
// @route   GET /api/messages/unread
// @access  Private
const getUnreadCounts = async (req, res, next) => {
  try {
    const unread = await Message.aggregate([
      { $match: { receiver: req.user._id, isRead: false } },
      { $group: { _id: '$sender', count: { $sum: 1 } } },
    ]);

    const counts = {};
    unread.forEach((item) => {
      counts[item._id.toString()] = item.count;
    });

    res.json(counts);
  } catch (error) {
    next(error);
  }
};

// Helper: generate consistent chat room ID
const getChatId = (id1, id2) => {
  return [id1, id2].sort().join('_');
};

module.exports = { sendMessage, getMessages, markAsRead, getUnreadCounts, getChatId };
