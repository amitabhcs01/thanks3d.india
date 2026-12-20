const CustomRequest = require('../models/CustomRequest');

const generateRequestCode = () => {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `CUST-${Date.now().toString().slice(-5)}${rand}`;
};

// @desc    Submit a custom 3D printing / keychain request
// @route   POST /api/custom-requests
// @access  Public
const createCustomRequest = async (req, res, next) => {
  try {
    const { customerName, customerPhone, itemType, description, quantity, referenceLink, notes } =
      req.body;

    const customRequest = await CustomRequest.create({
      requestCode: generateRequestCode(),
      customerName,
      customerPhone,
      itemType,
      description,
      quantity: Number(quantity) || 1,
      referenceLink: referenceLink || '',
      notes: notes || '',
    });

    res.status(201).json({ success: true, data: customRequest });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all custom requests
// @route   GET /api/admin/custom-requests
// @access  Private (Admin)
const getCustomRequests = async (req, res, next) => {
  try {
    const requests = await CustomRequest.find().sort({ createdAt: -1 });
    res.json({ success: true, count: requests.length, data: requests });
  } catch (error) {
    next(error);
  }
};

// @desc    Update custom request status
// @route   PATCH /api/admin/custom-requests/:id/status
// @access  Private (Admin)
const updateCustomRequestStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const request = await CustomRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!request) {
      res.status(404);
      throw new Error('Custom request not found');
    }

    res.json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
};

// @desc    Get custom requests for a specific customer phone number
// @route   GET /api/custom-requests/my/:phone
// @access  Public
const getMyCustomRequests = async (req, res, next) => {
  try {
    const phone = req.params.phone.trim();
    const requests = await CustomRequest.find({ customerPhone: phone }).sort({ createdAt: -1 });
    res.json({ success: true, count: requests.length, data: requests });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCustomRequest,
  getCustomRequests,
  updateCustomRequestStatus,
  getMyCustomRequests,
};
