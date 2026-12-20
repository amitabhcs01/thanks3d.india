const Order = require('../models/Order');
const Product = require('../models/Product');

const generateOrderCode = () => {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${Date.now().toString().slice(-5)}${rand}`;
};

// @desc    Create a new order (Customer Dual Flow: MongoDB + WhatsApp)
// @route   POST /api/orders
// @access  Public
const createOrder = async (req, res, next) => {
  try {
    const { productId, quantity, customerName, customerPhone, customerAddress, notes } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const qty = Number(quantity);
    if (!product.isPreOrder && product.stock < qty) {
      res.status(400);
      throw new Error(
        product.stock === 0
          ? 'This product is currently Out of Stock.'
          : `Only ${product.stock} unit(s) available in stock.`
      );
    }

    const totalPrice = product.price * qty;

    const order = await Order.create({
      orderCode: generateOrderCode(),
      product: product._id,
      productName: product.name,
      unitPrice: product.price,
      quantity: qty,
      totalPrice,
      customerName,
      customerPhone,
      customerAddress,
      notes: notes || '',
      isPreOrder: product.isPreOrder && product.stock < qty,
    });

    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders
// @route   GET /api/admin/orders
// @access  Private (Admin)
const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('product', 'name image stock isPreOrder')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (with optional auto-decrement stock on Confirmed)
// @route   PATCH /api/admin/orders/:id/status
// @access  Private (Admin)
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, autoDecrementStock } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Auto-decrement stock once when marked Confirmed (prevent double-deduction)
    if (status === 'Confirmed' && autoDecrementStock && !order.stockDeducted) {
      const product = await Product.findById(order.product);
      if (product) {
        product.stock = Math.max(0, product.stock - order.quantity);
        await product.save();
        order.stockDeducted = true;
      }
    }

    order.status = status;
    await order.save();

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, getOrders, updateOrderStatus };
