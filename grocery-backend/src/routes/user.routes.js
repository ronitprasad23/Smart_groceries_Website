const express = require('express');
const router = express.Router();
const { getAllUsers, updateUserRole, toggleUserStatus, deleteUser, getUserProfile, updateUserProfile, changePassword } = require('../controllers/user.controller');

router.get('/', getAllUsers);
router.put('/:id/role', updateUserRole);
router.put('/:id/status', toggleUserStatus);
router.delete('/:id', deleteUser);

// Profile routes
router.get('/profile/:id', getUserProfile);
router.put('/profile/:id', updateUserProfile);
router.put('/profile/:id/password', changePassword);

module.exports = router;
