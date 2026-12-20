import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Package,
  ShoppingCart,
  Sparkles,
  Plus,
  Minus,
  Trash2,
  Edit3,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import siteConfig from '../config/siteConfig';

const EMPTY_PRODUCT = {
  name: '',
  category: 'Custom Keychains',
  price: '',
  mrp: '',
  image: '',
  description: '',
  stock: 10,
  isPreOrder: false,
  isTrending: false,
  material: 'PLA+',
};

const AdminDashboard = () => {
  const { admin, loading: authLoading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customRequests, setCustomRequests] = useState([]);
  const [autoDecrement, setAutoDecrement] = useState(true);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [categories, setCategories] = useState([
    'Custom Keychains',
    '3D Models',
    'Car & Bike Collection',
    'Café & Bakery',
    'Accessories',
  ]);
  const [newCategory, setNewCategory] = useState('');
  const [heroSettings, setHeroSettings] = useState({
    heroBadge: 'Made to Order in India',
    heroTitle: 'Custom Keychains & Precision 3D Prints',
    heroSubtitle:
      'From personalized name keychains and NFC smart tags to articulated 3D models and LED lamps — crafted with vibrant PLA+ & delivered to your doorstep.',
    heroHighlights: [
      { title: '₹29+', subtitle: 'Custom Keychains' },
      { title: '12+ Pcs', subtitle: 'Bulk Discounts' },
      { title: 'Fast', subtitle: 'WhatsApp Ordering' },
      { title: 'NFC', subtitle: 'Smart Keychains' },
    ],
  });
  const [savingSettings, setSavingSettings] = useState(false);

  const fetchAllData = async () => {
    try {
      const [prodRes, ordRes, custRes, setRes] = await Promise.all([
        api.get('/products'),
        api.get('/admin/orders'),
        api.get('/admin/custom-requests'),
        api.get('/settings'),
      ]);
      if (setRes.data?.data) {
        setHeroSettings(setRes.data.data);
        if (Array.isArray(setRes.data.data.categories)) {
          setCategories((prev) =>
            Array.from(new Set([...prev, ...setRes.data.data.categories]))
          );
        }
      }
      const fetchedProducts = prodRes.data.data || [];
      setProducts(fetchedProducts);
      setCategories((prev) =>
        Array.from(new Set([...prev, ...fetchedProducts.map((p) => p.category).filter(Boolean)]))
      );
      setOrders(ordRes.data.data || []);
      setCustomRequests(custRes.data.data || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    }
  };

  useEffect(() => {
    if (admin) {
      fetchAllData();
    }
  }, [admin]);

  if (authLoading) {
    return <div className="p-12 text-center text-gray-500">Checking authentication...</div>;
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  // Quick Stock + / -
  const handleQuickStock = async (id, delta) => {
    try {
      const { data } = await api.patch(`/admin/products/${id}/stock`, { delta });
      setProducts((prev) => prev.map((p) => (p._id === id ? data.data : p)));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update stock');
    }
  };

  // Toggle Pre-Order
  const handleTogglePreOrder = async (id) => {
    try {
      const { data } = await api.patch(`/admin/products/${id}/preorder`);
      setProducts((prev) => prev.map((p) => (p._id === id ? data.data : p)));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle pre-order');
    }
  };

  // Save Product (Add or Edit)
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...productForm,
        price: Number(productForm.price),
        mrp: productForm.mrp ? Number(productForm.mrp) : undefined,
        stock: Number(productForm.stock),
      };

      if (editingProduct) {
        const { data } = await api.put(`/admin/products/${editingProduct._id}`, payload);
        setProducts((prev) => prev.map((p) => (p._id === editingProduct._id ? data.data : p)));
      } else {
        const { data } = await api.post('/admin/products', payload);
        setProducts((prev) => [data.data, ...prev]);
      }

      setProductModalOpen(false);
      setEditingProduct(null);
      setProductForm(EMPTY_PRODUCT);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save product');
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/admin/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete product');
    }
  };

  // Update Order Status
  const handleOrderStatus = async (orderId, status) => {
    try {
      const { data } = await api.patch(`/admin/orders/${orderId}/status`, {
        status,
        autoDecrementStock: autoDecrement,
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.data : o)));
      if (status === 'Confirmed' && autoDecrement) {
        fetchAllData(); // Refresh product stock counts
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status');
    }
  };

  // Update Custom Request Status
  const handleCustomStatus = async (reqId, status) => {
    try {
      const { data } = await api.patch(`/admin/custom-requests/${reqId}/status`, { status });
      setCustomRequests((prev) => prev.map((r) => (r._id === reqId ? data.data : r)));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update request status');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Admin Dashboard</h1>
          <p className="text-xs text-gray-500">Logged in as {admin.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setEditingProduct(null);
              setProductForm(EMPTY_PRODUCT);
              setProductModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-primary hover:bg-purple-800 text-white text-xs font-bold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs font-bold"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('products')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
            activeTab === 'products'
              ? 'bg-brand-primary text-white shadow'
              : 'bg-white text-gray-700 border border-gray-200'
          }`}
        >
          <Package className="w-4 h-4" />
          Inventory ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
            activeTab === 'orders'
              ? 'bg-brand-primary text-white shadow'
              : 'bg-white text-gray-700 border border-gray-200'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('custom')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
            activeTab === 'custom'
              ? 'bg-brand-primary text-white shadow'
              : 'bg-white text-gray-700 border border-gray-200'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Custom Requests ({customRequests.length})
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
            activeTab === 'settings'
              ? 'bg-brand-primary text-white shadow'
              : 'bg-white text-gray-700 border border-gray-200'
          }`}
        >
          <Edit3 className="w-4 h-4" />
          Site &amp; Hero Settings
        </button>
      </div>

      {/* TAB 1: INVENTORY & QUICK STOCK */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          {/* Add Category Bar */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <span className="text-sm font-bold text-gray-800">Manage Categories:</span>
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <input
                type="text"
                placeholder="New category name (e.g., Anime Keychains)"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-brand-primary outline-none"
              />
              <button
                type="button"
                onClick={async () => {
                  const trimmed = newCategory.trim();
                  if (trimmed && !categories.includes(trimmed)) {
                    const updatedCats = [...categories, trimmed];
                    setCategories(updatedCats);
                    setNewCategory('');
                    try {
                      await api.put('/admin/settings', { categories: updatedCats });
                    } catch (err) {
                      console.error('Failed to save category:', err);
                    }
                  }
                }}
                className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold whitespace-nowrap"
              >
                + Add Category
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold uppercase text-gray-500">
                <th className="p-4">Product</th>
                <th className="p-4">Price</th>
                <th className="p-4">Quick Stock</th>
                <th className="p-4">Pre-Order</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {products.map((p) => {
                const outOfStock = p.stock === 0 && !p.isPreOrder;
                return (
                  <tr key={p._id} className="hover:bg-gray-50/70">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-12 h-12 rounded-lg object-cover border border-gray-200 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-gray-900">{p.name}</p>
                          <p className="text-xs text-gray-500">{p.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-bold text-gray-900">
                      {siteConfig.currencySymbol}
                      {p.price}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleQuickStock(p._id, -1)}
                          disabled={p.stock === 0}
                          className="w-7 h-7 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40"
                          title="Decrement stock"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span
                          className={`w-10 text-center font-bold ${
                            outOfStock ? 'text-red-600' : 'text-gray-900'
                          }`}
                        >
                          {p.stock}
                        </span>
                        <button
                          onClick={() => handleQuickStock(p._id, 1)}
                          className="w-7 h-7 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                          title="Increment stock"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        {outOfStock && (
                          <span className="text-[11px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                            Out of Stock
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleTogglePreOrder(p._id)}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                          p.isPreOrder
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {p.isPreOrder ? 'Pre-Order ON' : 'Pre-Order OFF'}
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setEditingProduct(p);
                          setProductForm({
                            name: p.name,
                            category: p.category,
                            price: p.price,
                            mrp: p.mrp || '',
                            image: p.image,
                            description: p.description,
                            stock: p.stock,
                            isPreOrder: p.isPreOrder,
                            isTrending: p.isTrending,
                            material: p.material || 'PLA+',
                          });
                          setProductModalOpen(true);
                        }}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p._id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </div>
      )}

      {/* TAB 2: ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-gray-200 flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={autoDecrement}
                onChange={(e) => setAutoDecrement(e.target.checked)}
                className="w-4 h-4 accent-brand-primary rounded"
              />
              Auto-decrement product stock when order is marked &ldquo;Confirmed&rdquo;
            </label>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold uppercase text-gray-500">
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Product &amp; Qty</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-gray-50/70">
                    <td className="p-4">
                      <p className="font-bold text-gray-900">{o.orderCode}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(o.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-gray-900">{o.customerName}</p>
                      <p className="text-xs text-gray-500">{o.customerPhone}</p>
                      <p className="text-xs text-gray-400 max-w-xs truncate">{o.customerAddress}</p>
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-gray-900">{o.productName}</p>
                      <p className="text-xs text-gray-500">Qty: {o.quantity}</p>
                    </td>
                    <td className="p-4 font-extrabold text-brand-primary">
                      {siteConfig.currencySymbol}
                      {o.totalPrice}
                    </td>
                    <td className="p-4">
                      <select
                        value={o.status}
                        onChange={(e) => handleOrderStatus(o._id, e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-bold bg-white focus:ring-2 focus:ring-brand-primary outline-none"
                      >
                        {['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOM REQUESTS */}
      {activeTab === 'custom' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold uppercase text-gray-500">
                <th className="p-4">Request ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Details</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {customRequests.map((r) => (
                <tr key={r._id} className="hover:bg-gray-50/70">
                  <td className="p-4">
                    <p className="font-bold text-gray-900">{r.requestCode}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="p-4">
                    <p className="font-bold text-gray-900">{r.customerName}</p>
                    <p className="text-xs text-gray-500">{r.customerPhone}</p>
                  </td>
                  <td className="p-4 max-w-md">
                    <p className="font-semibold text-gray-900">
                      {r.itemType} (Qty: {r.quantity})
                    </p>
                    <p className="text-xs text-gray-600 mt-0.5">{r.description}</p>
                    {r.referenceLink && (
                      <a
                        href={r.referenceLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-brand-primary underline mt-1 inline-block"
                      >
                        View Reference Link
                      </a>
                    )}
                  </td>
                  <td className="p-4">
                    <select
                      value={r.status}
                      onChange={(e) => handleCustomStatus(r._id, e.target.value)}
                      className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-bold bg-white focus:ring-2 focus:ring-brand-primary outline-none"
                    >
                      {[
                        'Pending',
                        'Reviewed',
                        'Quoted',
                        'In Production',
                        'Completed',
                        'Cancelled',
                      ].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: SITE & HERO SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSavingSettings(true);
            try {
              await api.put('/admin/settings', heroSettings);
              alert('Hero & Site settings saved! Refresh Home page to see changes.');
            } catch (err) {
              alert(err.response?.data?.message || 'Failed to save settings');
            } finally {
              setSavingSettings(false);
            }
          }}
          className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5 max-w-3xl"
        >
          <h2 className="text-lg font-extrabold text-gray-900">Edit Home Page Hero Banner</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Top Badge Text</label>
              <input
                type="text"
                value={heroSettings.heroBadge}
                onChange={(e) => setHeroSettings({ ...heroSettings, heroBadge: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Main Heading</label>
              <input
                type="text"
                value={heroSettings.heroTitle}
                onChange={(e) => setHeroSettings({ ...heroSettings, heroTitle: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Subtitle</label>
              <textarea
                rows={2}
                value={heroSettings.heroSubtitle}
                onChange={(e) =>
                  setHeroSettings({ ...heroSettings, heroSubtitle: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100">
            <h3 className="text-sm font-extrabold text-gray-900 mb-3">
              4 Hero Highlight Cards (Right Side)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(heroSettings.heroHighlights || []).map((card, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-gray-200 bg-gray-50 space-y-2">
                  <span className="text-[11px] font-bold text-gray-500 uppercase">
                    Card {idx + 1}
                  </span>
                  <input
                    type="text"
                    placeholder="Title (e.g. ₹29+)"
                    value={card.title}
                    onChange={(e) => {
                      const updated = [...heroSettings.heroHighlights];
                      updated[idx] = { ...updated[idx], title: e.target.value };
                      setHeroSettings({ ...heroSettings, heroHighlights: updated });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm font-bold bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle (e.g. Custom Keychains)"
                    value={card.subtitle}
                    onChange={(e) => {
                      const updated = [...heroSettings.heroHighlights];
                      updated[idx] = { ...updated[idx], subtitle: e.target.value };
                      setHeroSettings({ ...heroSettings, heroHighlights: updated });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-xs bg-white"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="px-6 py-3 rounded-xl bg-brand-primary hover:bg-orange-700 text-white font-bold text-sm shadow-md disabled:opacity-50"
          >
            {savingSettings ? 'Saving...' : 'Save Hero Settings'}
          </button>
        </form>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl my-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-lg font-extrabold text-gray-900">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                onClick={() => setProductModalOpen(false)}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Product Name *"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm bg-white"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Material (e.g., PLA+)"
                  value={productForm.material}
                  onChange={(e) => setProductForm({ ...productForm, material: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="Price (₹) *"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="MRP (₹)"
                  value={productForm.mrp}
                  onChange={(e) => setProductForm({ ...productForm, mrp: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
                />
                <input
                  type="number"
                  required
                  min={0}
                  placeholder="Stock *"
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
                />
              </div>
              <input
                type="url"
                required
                placeholder="Image URL *"
                value={productForm.image}
                onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
              <textarea
                rows={3}
                required
                placeholder="Product Description *"
                value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
              <div className="flex items-center gap-6 pt-1 text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isPreOrder}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isPreOrder: e.target.checked })
                    }
                    className="accent-brand-primary"
                  />
                  Enable Pre-Order
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isTrending}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isTrending: e.target.checked })
                    }
                    className="accent-brand-primary"
                  />
                  Mark Trending
                </label>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-brand-primary hover:bg-purple-800 text-white font-bold text-sm"
              >
                {editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
