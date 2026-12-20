const express = require('express');
const SiteSettings = require('../models/SiteSettings');

const router = express.Router();

// @desc    Get public site/hero settings
// @route   GET /api/settings
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create({});
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
