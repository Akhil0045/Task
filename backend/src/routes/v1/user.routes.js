const express = require('express');
const router = express.Router();

const {
  getAllUsers, getUserById, updateUserRole, toggleUserActive, updateMe, deleteUser
} = require('../../controllers/user.controller');
const { protect, restrictTo } = require('../../middleware/auth.middleware');

router.use(protect);

// Self-service
router.patch('/me', updateMe);

// Admin only
router.use(restrictTo('admin'));
router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.patch('/:id/role', updateUserRole);
router.patch('/:id/toggle-active', toggleUserActive);
router.delete('/:id', deleteUser);

module.exports = router;
