import { useState, useEffect } from 'react';
import { Sparkles, Send, MessageCircle, CheckCircle2, AlertCircle, Clock, User } from 'lucide-react';
import api from '../services/api';
import siteConfig from '../config/siteConfig';

const Customization = () => {
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    itemType: 'Custom Keychain',
    quantity: 1,
    description: '',
    referenceLink: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRequest, setSubmittedRequest] = useState(null);
  const [loginPhone, setLoginPhone] = useState(() => localStorage.getItem('customerPhone') || '');
  const [myRequests, setMyRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  const fetchMyRequests = async (phone) => {
    if (!phone || !phone.trim()) return;
    setLoadingRequests(true);
    try {
      const { data } = await api.get(`/custom-requests/my/${encodeURIComponent(phone.trim())}`);
      setMyRequests(data.data || []);
      localStorage.setItem('customerPhone', phone.trim());
    } catch (err) {
      console.error('Failed to load your requests:', err);
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    if (loginPhone) {
      fetchMyRequests(loginPhone);
    }
  }, []);

  const buildWhatsAppUrl = (reqData) => {
    const msg = [
      `Hello *${siteConfig.brandName}*! I submitted a Custom 3D Print Request:`,
      ``,
      `*Request ID:* ${reqData.requestCode}`,
      `*Type:* ${reqData.itemType}`,
      `*Quantity:* ${reqData.quantity}`,
      `*Description:* ${reqData.description}`,
      reqData.referenceLink ? `*Reference Link:* ${reqData.referenceLink}` : '',
      reqData.notes ? `*Notes:* ${reqData.notes}` : '',
      ``,
      `*Customer:* ${reqData.customerName} (${reqData.customerPhone})`,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const { data } = await api.post('/custom-requests', form);
      const saved = data.data;
      const waUrl = buildWhatsAppUrl(saved);
      setSubmittedRequest({
        data: saved,
        waUrl,
      });
      setLoginPhone(form.customerPhone);
      fetchMyRequests(form.customerPhone);
      // Automatically open WhatsApp directly without asking
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-brand-primary to-brand-secondary px-6 py-8 text-white">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-pink-100 mb-2">
            <Sparkles className="w-4 h-4" />
            Custom 3D Printing Studio
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Request a Custom Keychain or 3D Model
          </h1>
          <p className="text-sm text-pink-100 mt-1.5">
            Share your idea, STL/image link, or bulk event requirement. We will review and send you
            a quote!
          </p>
        </div>

        {submittedRequest ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900">Request Received!</h2>
            <p className="text-sm text-gray-600 max-w-md mx-auto">
              Your Request ID is{' '}
              <span className="font-bold text-gray-900">{submittedRequest.data.requestCode}</span>.
              Our team will review it shortly. You can also send the details directly on WhatsApp
              for a faster quote.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <a
                href={submittedRequest.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md"
              >
                <MessageCircle className="w-5 h-5" />
                Chat on WhatsApp
              </a>
              <button
                onClick={() => {
                  setSubmittedRequest(null);
                  setForm({
                    customerName: '',
                    customerPhone: '',
                    itemType: 'Custom Keychain',
                    quantity: 1,
                    description: '',
                    referenceLink: '',
                    notes: '',
                  });
                }}
                className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Your Name *</label>
                <input
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="e.g., Rahul Sharma"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  WhatsApp / Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  placeholder="e.g., 9876543210"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Item Type</label>
                <select
                  value={form.itemType}
                  onChange={(e) => setForm({ ...form, itemType: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm bg-white focus:ring-2 focus:ring-brand-primary outline-none"
                >
                  <option value="Custom Keychain">Custom Keychain</option>
                  <option value="3D Printed Model">3D Printed Model</option>
                  <option value="Bulk / Corporate Order">Bulk / Corporate Order</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Quantity *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Design Description &amp; Dimensions *
              </label>
              <textarea
                rows={4}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your custom keychain text, colors, size, or 3D model requirements..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Reference Image / STL / Google Drive Link (Optional)
              </label>
              <input
                type="url"
                value={form.referenceLink}
                onChange={(e) => setForm({ ...form, referenceLink: e.target.value })}
                placeholder="https://drive.google.com/... or Thingiverse/Printables link"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Additional Notes (Optional)
              </label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Urgent delivery date, gift wrapping, etc."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-bold text-sm shadow-lg hover:opacity-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Submitting Request...' : 'Submit Custom Request'}
            </button>
          </form>
        )}
      </div>

      {/* Customer Login & View My Custom Requests */}
      <div className="mt-8 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
              <User className="w-5 h-5 text-brand-primary" />
              My Custom Requests
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Enter your WhatsApp / Phone number to view &amp; track your custom 3D print requests
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchMyRequests(loginPhone);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="tel"
              required
              placeholder="Enter Phone Number"
              value={loginPhone}
              onChange={(e) => setLoginPhone(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary outline-none w-44 sm:w-52"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold"
            >
              View My Items
            </button>
          </form>
        </div>

        {loadingRequests ? (
          <p className="text-sm text-gray-500 text-center py-4">Loading your requests...</p>
        ) : myRequests.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">
            {loginPhone
              ? 'No custom requests found for this phone number.'
              : 'Enter your phone number above to see your submitted custom requests.'}
          </p>
        ) : (
          <div className="space-y-3">
            {myRequests.map((reqItem) => (
              <div
                key={reqItem._id}
                className="p-4 rounded-2xl border border-gray-200 bg-gray-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-brand-primary">
                      {reqItem.requestCode}
                    </span>
                    <span className="text-xs text-gray-400">
                      • {new Date(reqItem.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="font-bold text-gray-900 text-sm mt-1">
                    {reqItem.itemType} (Qty: {reqItem.quantity})
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">{reqItem.description}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-brand-primary self-start sm:self-center shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                  {reqItem.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Customization;
