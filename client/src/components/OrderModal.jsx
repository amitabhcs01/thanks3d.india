import { useState } from 'react';
import { X, Plus, Minus, ShoppingBag, MessageCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../services/api';
import siteConfig from '../config/siteConfig';

const OrderModal = ({ product, onClose }) => {
  const [customerUser, setCustomerUser] = useState(() => {
    try {
      const saved = localStorage.getItem('customerUser');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loginName, setLoginName] = useState('');
  const [loginPhone, setLoginPhone] = useState('');

  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState(() => customerUser?.name || '');
  const [customerPhone, setCustomerPhone] = useState(() => customerUser?.phone || '');
  const [customerAddress, setCustomerAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(null);

  if (!product) return null;

  const isOutOfStock = product.stock === 0 && !product.isPreOrder;
  const maxQty = product.isPreOrder ? 50 : Math.max(1, product.stock);
  const totalPrice = product.price * quantity;
  const productUrl = `${window.location.origin}/product/${product._id}`;

  const buildInquiryWhatsAppUrl = () => {
    const message = [
      `Hello *${siteConfig.brandName}*! I have a *Product Inquiry* before ordering:`,
      ``,
      `*Product:* ${product.name}`,
      `*Price:* ${siteConfig.currencySymbol}${product.price}`,
      `*Interested Qty:* ${quantity}`,
      `*Product Link:* ${productUrl}`,
      `*Product Photo:* ${product.image}`,
      notes ? `*My Question / Note:* ${notes}` : `*Question:* Please share more details / customization options.`,
    ].join('\n');

    return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  const buildWhatsAppUrl = (order) => {
    const message = [
      `Hello *${siteConfig.brandName}*! I just placed an order:`,
      ``,
      `*Order ID:* ${order.orderCode}`,
      `*Product:* ${order.productName}`,
      `*Quantity:* ${order.quantity}`,
      `*Total Price:* ${siteConfig.currencySymbol}${order.totalPrice}`,
      order.isPreOrder ? `*Type:* Pre-Order` : '',
      ``,
      `*Customer Details:*`,
      `Name: ${order.customerName}`,
      `Phone: ${order.customerPhone}`,
      `Address: ${order.customerAddress}`,
      order.notes ? `Notes: ${order.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const { data } = await api.post('/orders', {
        productId: product._id,
        quantity,
        customerName,
        customerPhone,
        customerAddress,
        notes,
      });

      const createdOrder = data.data;
      const waUrl = buildWhatsAppUrl(createdOrder);
      setOrderSuccess({ order: createdOrder, waUrl });

      // Automatically open WhatsApp in a new tab
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 bg-gray-50">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
            {product.category}
          </span>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-200 text-gray-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderSuccess ? (
          <div className="p-6 sm:p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-2xl font-extrabold text-gray-900">Order Saved Successfully!</h3>
            <p className="text-sm text-gray-600 max-w-md mx-auto">
              Your Order ID is{' '}
              <span className="font-bold text-gray-900">{orderSuccess.order.orderCode}</span>.
              Please send the pre-filled WhatsApp message to confirm your order with our team.
            </p>

            <div className="bg-gray-50 rounded-xl p-4 text-left text-sm max-w-md mx-auto border border-gray-200 space-y-1">
              <p>
                <span className="font-semibold">Product:</span> {orderSuccess.order.productName}
              </p>
              <p>
                <span className="font-semibold">Quantity:</span> {orderSuccess.order.quantity}
              </p>
              <p>
                <span className="font-semibold">Total:</span> {siteConfig.currencySymbol}
                {orderSuccess.order.totalPrice}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <a
                href={orderSuccess.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                Send Order on WhatsApp
              </a>
              <button
                onClick={onClose}
                className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Left: Product Visual & Info */}
            <div className="p-5 sm:p-6 bg-gray-50/60 border-b md:border-b-0 md:border-r border-gray-100 flex flex-col justify-between">
              <div>
                <div className="aspect-square rounded-xl overflow-hidden bg-white border border-gray-200 mb-4">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h2 className="text-xl font-extrabold text-gray-900">{product.name}</h2>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">{product.description}</p>
                {product.material && (
                  <p className="text-xs text-gray-500 mt-2">
                    <span className="font-semibold">Material:</span> {product.material}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
                <div>
                  <span className="text-2xl font-extrabold text-gray-900">
                    {siteConfig.currencySymbol}
                    {product.price}
                  </span>
                  {product.mrp && product.mrp > product.price && (
                    <span className="text-sm text-gray-400 line-through ml-2">
                      {siteConfig.currencySymbol}
                      {product.mrp}
                    </span>
                  )}
                </div>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full ${isOutOfStock
                      ? 'bg-red-100 text-red-700'
                      : product.isPreOrder
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                >
                  {isOutOfStock
                    ? 'Out of Stock'
                    : product.isPreOrder
                      ? 'Pre-Order Open'
                      : `${product.stock} In Stock`}
                </span>
              </div>
            </div>

            {/* Right: Customer Login Gate OR Quantity & Order Form */}
            {!customerUser ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const userObj = { name: loginName.trim(), phone: loginPhone.trim() };
                  localStorage.setItem('customerUser', JSON.stringify(userObj));
                  localStorage.setItem('customerPhone', userObj.phone);
                  setCustomerUser(userObj);
                  setCustomerName(userObj.name);
                  setCustomerPhone(userObj.phone);
                }}
                className="p-5 sm:p-6 space-y-4 flex flex-col justify-center"
              >
                <div>
                  <h3 className="text-lg font-extrabold text-gray-900">Customer Login</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Please login with your Name &amp; WhatsApp number to place an order or send an
                    inquiry, so we can send you updates!
                  </p>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Your Full Name *"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="WhatsApp / Phone Number *"
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-brand-primary hover:bg-orange-700 text-white font-bold text-sm shadow-md"
                >
                  Login &amp; Continue
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-brand-primary" />
                  Quick Order Details
                </h3>

                {error && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium border border-red-200">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Quantity Selector & Live Total */}
                <div className="flex items-center justify-between bg-pink-50/70 border border-pink-100 rounded-xl p-3">
                  <div>
                    <span className="text-xs font-semibold text-gray-600 block">Quantity</span>
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        type="button"
                        disabled={quantity <= 1 || isOutOfStock}
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-8 h-8 rounded-lg bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-bold text-gray-900">{quantity}</span>
                      <button
                        type="button"
                        disabled={quantity >= maxQty || isOutOfStock}
                        onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                        className="w-8 h-8 rounded-lg bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-semibold text-gray-600 block">Total Price</span>
                    <span className="text-2xl font-extrabold text-brand-primary">
                      {siteConfig.currencySymbol}
                      {totalPrice}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Full Name *"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="WhatsApp / Phone Number *"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Full Delivery Address (with Pincode) *"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Custom text / color preference (optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || isOutOfStock}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-bold text-sm shadow-lg hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-5 h-5" />
                  {isOutOfStock
                    ? 'Currently Out of Stock'
                    : submitting
                      ? 'Placing Order...'
                      : `Order Now (${siteConfig.currencySymbol}${totalPrice}) via WhatsApp`}
                </button>

                <a
                  href={buildInquiryWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-xl border-2 border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-bold text-sm transition-all flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  Product Inquiry on WhatsApp
                </a>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderModal;
