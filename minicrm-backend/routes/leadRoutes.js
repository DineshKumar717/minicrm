const express = require('express');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const { createLead, getLeads, getLeadById, updateLead, deleteLead } = require('../controllers/leadController');

const router = express.Router();

router.post('/', auth, requireAdmin, createLead);
router.get('/', auth, getLeads);
router.get('/:id', auth, getLeadById);
router.put('/:id', auth, requireAdmin, updateLead);
router.delete('/:id', auth, requireAdmin, deleteLead);

module.exports = router;
