const User = require('../models/User');

// @desc    Get all users (for chat list)
// @route   GET /api/users
// @access  Private
const getUsers = async (req, res, next) => {
  try {
    const search = req.query.search || '';

    const query = {
      _id: { $ne: req.user._id },
      isBlocked: false,
      role: 'user',
    };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ name: 1 })
      .limit(50);

    const usersWithAvatar = users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      avatar: u.getAvatarUrl(),
      bio: u.bio,
      lastSeen: u.lastSeen,
    }));

    res.json(usersWithAvatar);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user profile
// @route   GET /api/users/:id
// @access  Private
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.getAvatarUrl(),
      bio: user.bio,
      lastSeen: user.lastSeen,
      createdAt: user.createdAt,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, getUserById };
