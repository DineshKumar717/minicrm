const express = require('express');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const { createCompany, getCompanies, getCompanyById } = require('../controllers/companyController');

const router = express.Router();

router.post('/', auth, requireAdmin, createCompany);
router.get('/', auth, getCompanies);
router.get('/:id', auth, getCompanyById);

module.exports = router;
