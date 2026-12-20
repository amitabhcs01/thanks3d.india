const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 2000,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      default: 'Custom Keychains',
    },
    price: {
      type: Number,
      required: [true, 'Price in INR is required'],
      min: [1, 'Price must be at least 1'],
    },
    mrp: {
      type: Number,
      min: [1, 'MRP must be at least 1'],
    },
    image: {
      type: String,
      required: [true, 'Product image URL is required'],
      trim: true,
    },
    stock: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    isPreOrder: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    material: {
      type: String,
      trim: true,
      default: 'PLA+ / Premium Acrylic',
    },
  },
  { timestamps: true }
);

// Virtual field for discount percentage
productSchema.virtual('discountPercent').get(function () {
  if (this.mrp && this.mrp > this.price) {
    return Math.round(((this.mrp - this.price) / this.mrp) * 100);
  }
  return 0;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
