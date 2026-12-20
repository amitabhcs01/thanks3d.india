const express = require('express');
const { body } = require('express-validator');
const {
  createCustomRequest,
  getMyCustomRequests,
} = require('../controllers/customRequestController');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/',
  [
    body('customerName').trim().notEmpty().withMessage('Name is required'),
    body('customerPhone').trim().notEmpty().withMessage('Phone number is required'),
    body('description').trim().notEmpty().withMessage('Project description is required'),
    body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    validateRequest,
  ],
  createCustomRequest
);

router.get('/my/:phone', getMyCustomRequests);

module.exports = router;
