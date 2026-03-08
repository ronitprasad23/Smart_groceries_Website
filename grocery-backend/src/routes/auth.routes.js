// Define route here
const express = require('express');
const router = express.Router();
const { testController, signup, login } = require('../controllers/auth.controller');

router.get('/test', testController);
router.post('/signup', signup);
router.post('/login', login);

module.exports = router;
