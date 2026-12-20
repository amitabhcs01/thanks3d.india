const express = require('express');
const { body } = require('express-validator');
const { protectAdmin } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  createProduct,
  updateProduct,
  deleteProduct,
  adjustStock,
  togglePreOrder,
} = require('../controllers/productController');
const { getOrders, updateOrderStatus } = require('../controllers/orderController');
const {
  getCustomRequests,
  updateCustomRequestStatus,
} = require('../controllers/customRequestController');
const SiteSettings = require('../models/SiteSettings');

const router = express.Router();

// Protect all /api/admin/* routes
router.use(protectAdmin);

// Product management
router.post(
  '/products',
  [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('price').isFloat({ min: 1 }).withMessage('Price must be greater than 0'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('image').trim().notEmpty().withMessage('Image URL is required'),
    validateRequest,
  ],
  createProduct
);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);
router.patch(
  '/products/:id/stock',
  [body('delta').isInt().withMessage('Delta must be an integer'), validateRequest],
  adjustStock
);
router.patch('/products/:id/preorder', togglePreOrder);

// Order management
router.get('/orders', getOrders);
router.patch(
  '/orders/:id/status',
  [
    body('status')
      .isIn(['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'])
      .withMessage('Invalid order status'),
    validateRequest,
  ],
  updateOrderStatus
);

// Custom request management
router.get('/custom-requests', getCustomRequests);
router.patch(
  '/custom-requests/:id/status',
  [
    body('status')
      .isIn(['Pending', 'Reviewed', 'Quoted', 'In Production', 'Completed', 'Cancelled'])
      .withMessage('Invalid custom request status'),
    validateRequest,
  ],
  updateCustomRequestStatus
);

// Site & Hero Settings management
router.put('/settings', async (req, res, next) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create(req.body);
    } else {
      settings.heroBadge = req.body.heroBadge ?? settings.heroBadge;
      settings.heroTitle = req.body.heroTitle ?? settings.heroTitle;
      settings.heroSubtitle = req.body.heroSubtitle ?? settings.heroSubtitle;
      if (Array.isArray(req.body.heroHighlights)) {
        settings.heroHighlights = req.body.heroHighlights;
      }
      if (Array.isArray(req.body.categories)) {
        settings.categories = req.body.categories;
      }
      await settings.save();
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
