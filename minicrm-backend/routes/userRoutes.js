const express = require('express');
const auth = require('../middleware/auth');
const { getUsers } = require('../controllers/userController');

const router = express.Router();

router.get('/', auth, getUsers);

module.exports = router;
