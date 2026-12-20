const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema(
  {
    heroBadge: {
      type: String,
      default: 'Made to Order in India',
    },
    heroTitle: {
      type: String,
      default: 'Custom Keychains & Precision 3D Prints',
    },
    heroSubtitle: {
      type: String,
      default:
        'From personalized name keychains and NFC smart tags to articulated 3D models and LED lamps — crafted with vibrant PLA+ & delivered to your doorstep.',
    },
    heroHighlights: {
      type: [
        {
          title: { type: String, required: true },
          subtitle: { type: String, required: true },
        },
      ],
      default: [
        { title: '₹29+', subtitle: 'Custom Keychains' },
        { title: '12+ Pcs', subtitle: 'Bulk Discounts' },
        { title: 'Fast', subtitle: 'WhatsApp Ordering' },
        { title: 'NFC', subtitle: 'Smart Keychains' },
      ],
    },
    categories: {
      type: [String],
      default: [
        'Custom Keychains',
        '3D Models',
        'Car & Bike Collection',
        'Café & Bakery',
        'Accessories',
      ],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
