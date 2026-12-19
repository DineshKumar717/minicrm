const express = require('express');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const { createTask, getTasks, updateTaskStatus } = require('../controllers/taskController');

const router = express.Router();

router.post('/', auth, requireAdmin, createTask);
router.get('/', auth, getTasks);
router.put('/:id/status', auth, updateTaskStatus);

module.exports = router;
