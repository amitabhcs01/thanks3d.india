const express = require('express');
const { body } = require('express-validator');
const { loginAdmin, getMe, logoutAdmin } = require('../controllers/authController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validateRequest,
  ],
  loginAdmin
);

router.get('/me', protectAdmin, getMe);
router.post('/logout', logoutAdmin);

module.exports = router;
