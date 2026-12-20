const express = require('express');
const { body } = require('express-validator');
const { createOrder } = require('../controllers/orderController');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/',
  [
    body('productId').isMongoId().withMessage('Valid product ID is required'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('customerName').trim().notEmpty().withMessage('Customer name is required'),
    body('customerPhone').trim().notEmpty().withMessage('Phone number is required'),
    body('customerAddress').trim().notEmpty().withMessage('Delivery address is required'),
    validateRequest,
  ],
  createOrder
);

module.exports = router;
