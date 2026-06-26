const express = require('express');
const router = express.Router();
const { getAllUsers, deleteUser, toggleBlockUser, getStats } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly);

router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/block', toggleBlockUser);
router.get('/stats', getStats);

module.exports = router;
