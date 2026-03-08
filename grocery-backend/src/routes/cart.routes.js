const express = require('express');
const router = express.Router();
const { cartController } = require('../controllers/cart.controller');

router.get('/test', cartController);

module.exports = router;
