import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Share2, Check, Plus, Minus, MessageCircle, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import siteConfig from '../config/siteConfig';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.data);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto p-12 text-center text-gray-500">Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="max-w-5xl mx-auto p-12 text-center space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Product Not Found</h2>
        <Link to="/" className="text-brand-primary font-bold underline">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stock === 0 && !product.isPreOrder;
  const maxQty = product.isPreOrder ? 50 : Math.max(1, product.stock);
  const totalPrice = product.price * quantity;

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
      const order = data.data;
      const msg = [
        `Hello *${siteConfig.brandName}*! I just placed an order:`,
        ``,
        `*Order ID:* ${order.orderCode}`,
        `*Product:* ${order.productName}`,
        `*Product Link:* ${window.location.href}`,
        `*Quantity:* ${order.quantity}`,
        `*Total Price:* ${siteConfig.currencySymbol}${order.totalPrice}`,
        ``,
        `*Customer:* ${order.customerName} (${order.customerPhone})`,
        `Address: ${order.customerAddress}`,
      ].join('\n');
      const waUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(msg)}`;
      setOrderSuccess({ order, waUrl });
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-600 hover:text-brand-primary"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Catalog
        </Link>
        <button
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 hover:border-brand-primary"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
          {copied ? 'Link Copied!' : 'Share Product Link'}
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <div className="p-6 bg-gray-50 flex flex-col justify-between border-b md:border-b-0 md:border-r border-gray-100">
          <div className="aspect-square rounded-2xl overflow-hidden bg-white border border-gray-200 mb-4">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase text-brand-primary">{product.category}</span>
            <h1 className="text-2xl font-extrabold text-gray-900 mt-1">{product.name}</h1>
            <p className="text-sm text-gray-600 mt-2">{product.description}</p>
            <div className="mt-4 flex items-center gap-3">
              <span className="text-3xl font-extrabold text-gray-900">
                {siteConfig.currencySymbol}
                {product.price}
              </span>
              {product.mrp && product.mrp > product.price && (
                <span className="text-base text-gray-400 line-through">
                  {siteConfig.currencySymbol}
                  {product.mrp}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {orderSuccess ? (
            <div className="text-center space-y-4 py-8">
              <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
              <h2 className="text-2xl font-extrabold">Order Confirmed!</h2>
              <p className="text-sm text-gray-600">
                Order ID: <span className="font-bold">{orderSuccess.order.orderCode}</span>
              </p>
              <a
                href={orderSuccess.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white font-bold"
              >
                <MessageCircle className="w-5 h-5" />
                Open WhatsApp
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-lg font-extrabold text-gray-900">Order This Item</h2>
              {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}
              <div className="flex items-center justify-between bg-orange-50 border border-orange-100 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-300 flex items-center justify-center"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-bold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-300 flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-2xl font-extrabold text-brand-primary">
                  {siteConfig.currencySymbol}
                  {totalPrice}
                </span>
              </div>
              <input
                type="text"
                required
                placeholder="Your Full Name *"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
              />
              <input
                type="tel"
                required
                placeholder="WhatsApp / Phone Number *"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
              />
              <textarea
                required
                rows={2}
                placeholder="Delivery Address *"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
              />
              <input
                type="text"
                placeholder="Custom text / color (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
              />
              <button
                type="submit"
                disabled={submitting || isOutOfStock}
                className="w-full py-3.5 rounded-xl bg-brand-primary hover:bg-orange-700 text-white font-bold text-sm shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                {isOutOfStock ? 'Out of Stock' : `Order Now (${siteConfig.currencySymbol}${totalPrice})`}
              </button>

              <a
                href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
                  [
                    `Hello *${siteConfig.brandName}*! I have a *Product Inquiry* before ordering:`,
                    ``,
                    `*Product:* ${product.name}`,
                    `*Price:* ${siteConfig.currencySymbol}${product.price}`,
                    `*Interested Qty:* ${quantity}`,
                    `*Product Link:* ${window.location.href}`,
                    `*Product Photo:* ${product.image}`,
                    notes
                      ? `*My Question / Note:* ${notes}`
                      : `*Question:* Please share more details / customization options.`,
                  ].join('\n')
                )}`}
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
      </div>
    </div>
  );
};

export default ProductDetail;
