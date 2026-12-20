import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sparkles, ArrowRight, PackageOpen } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import OrderModal from '../components/OrderModal';

const DEFAULT_CATEGORIES = ['All', 'Custom Keychains', '3D Models', 'Pre-Order', 'Trending'];

const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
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

  useEffect(() => {
    api
      .get('/settings')
      .then(({ data }) => {
        if (data?.data) {
          setHeroSettings(data.data);
          if (Array.isArray(data.data.categories) && data.data.categories.length > 0) {
            setCategories((prev) =>
              Array.from(new Set([...DEFAULT_CATEGORIES, ...data.data.categories, ...prev]))
            );
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (activeCategory !== 'All') params.category = activeCategory;
        if (searchTerm.trim()) params.search = searchTerm.trim();

        const { data } = await api.get('/products', { params });
        const fetched = data.data || [];
        setProducts(fetched);
        if (activeCategory === 'All' && !searchTerm.trim()) {
          const dynamicCats = Array.from(
            new Set([...DEFAULT_CATEGORIES, ...fetched.map((p) => p.category).filter(Boolean)])
          );
          setCategories(dynamicCats);
        }
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(fetchProducts, 250);
    return () => clearTimeout(debounce);
  }, [activeCategory, searchTerm]);

  return (
    <div className="min-h-screen">
      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-gray-900 via-gray-900 to-brand-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl space-y-4 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-primary/25 border border-brand-primary/40 text-orange-200 text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-brand-secondary" />
              {heroSettings.heroBadge}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              {heroSettings.heroTitle}
            </h1>
            <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
              {heroSettings.heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start pt-2">
              <a
                href="#catalog"
                className="px-6 py-3 rounded-xl bg-brand-primary hover:bg-orange-700 text-white font-bold text-sm shadow-lg transition-colors"
              >
                Explore Catalog
              </a>
              <Link
                to="/customization"
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/25 transition-colors inline-flex items-center gap-1.5"
              >
                Request Custom 3D Print
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="hidden md:grid grid-cols-2 gap-3 w-80 shrink-0">
            {(heroSettings.heroHighlights || []).map((item, idx) => (
              <div
                key={idx}
                className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15"
              >
                <p className="text-2xl font-extrabold text-orange-300">{item.title}</p>
                <p className="text-xs text-gray-200 mt-1">{item.subtitle}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Search & Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                  activeCategory === cat
                    ? 'bg-brand-primary text-white shadow-md'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-brand-primary hover:text-brand-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search keychains, 3D models..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm focus:ring-2 focus:ring-brand-primary focus:border-transparent outline-none shadow-sm"
            />
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-gray-200 p-3 animate-pulse space-y-3"
              >
                <div className="aspect-square bg-gray-200 rounded-xl" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
            <PackageOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-gray-800">No products found</h3>
            <p className="text-sm text-gray-500 mt-1">
              Try clearing your search or switching categories.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onSelect={(p) => setSelectedProduct(p)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Order Modal */}
      {selectedProduct && (
        <OrderModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
};

export default Home;
