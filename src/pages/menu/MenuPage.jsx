import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import CategoryList from '../../components/menu/CategoryList';
import ProductCard from '../../components/menu/ProductCard';
import ProductDetails from '../../components/menu/ProductDetails';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { categoriesService } from '../../services/categories.service';
import { productsService } from '../../services/products.service';

const FALLBACK_CATEGORIES = [
  { id: 'cat-1', name: 'البرجر والساندوتشات' },
  { id: 'cat-2', name: 'الدجاج المقرمش (Fried Chicken)' },
  { id: 'cat-3', name: 'المقبلات والبطاطس' },
  { id: 'cat-4', name: 'المشروبات المنعشة' },
];

const FALLBACK_PRODUCTS = [
  {
    id: 'prod-1',
    category_id: 'cat-1',
    name: 'كلاسيك سماش برجر',
    description: 'شريحتان من لحم الأنجوس الطازج مع الجبن الذائب وصوص Eat It الخاص وقطع المخلل داخل خبز البريوش الطري',
    price: 32.0,
    image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    is_featured: true,
    is_available: true,
    product_option_groups: [],
  },
  {
    id: 'prod-2',
    category_id: 'cat-2',
    name: 'دجاج إيت إت المقرمش الحار',
    description: 'قطع دجاج مقرمشة بتتبيلة خاصة حارة ومقرمشة مع صلصة الشيدر والبطاطس الذهبية',
    price: 28.0,
    image_url: 'https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?w=600&auto=format&fit=crop&q=80',
    is_featured: true,
    is_available: true,
    product_option_groups: [],
  },
];

export default function MenuPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [cats, prods] = await Promise.allSettled([
          categoriesService.getActiveCategories(),
          productsService.getProductsByCategory(),
        ]);

        if (cats.status === 'fulfilled' && cats.value?.length > 0) {
          setCategories(cats.value);
        } else {
          setCategories(FALLBACK_CATEGORIES);
        }

        if (prods.status === 'fulfilled' && prods.value?.length > 0) {
          setProducts(prods.value);
        } else {
          setProducts(FALLBACK_PRODUCTS);
        }
      } catch (err) {
        console.error('Error loading menu:', err);
        setCategories(FALLBACK_CATEGORIES);
        setProducts(FALLBACK_PRODUCTS);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredProducts = products.filter((prod) => {
    const matchesCategory = selectedCategoryId ? prod.category_id === selectedCategoryId : true;
    const matchesSearch = searchQuery
      ? prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.description?.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-2">
      {/* Search & Brand Banner Header (Clean, Punchy, No AI Slop) */}
      <div className="bg-[#121418] border-b border-white/5 py-6 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 space-x-reverse mb-1.5">
              <span className="w-2 h-2 rounded-full bg-primary-500 animate-ping" />
              <span className="text-xs font-black tracking-widest uppercase text-primary-500">
                Fresh & Hot Daily
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              قائمة الطعام
            </h2>
            <p className="text-xs font-medium text-gray-400 mt-1">
              برجر اللحم المشوي، قطع الدجاج الذهبية المقرمشة، وأشهى المقبلات.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن وجبة أو برجر..."
              className="w-full bg-[#1a1d24] text-xs font-medium text-white rounded-xl pr-10 pl-4 py-3 border border-white/5 focus:border-primary-500/80 focus:bg-[#20242e] focus:outline-none transition-all placeholder:text-gray-500"
            />
          </div>
        </div>
      </div>

      {/* Category Pills Header */}
      <CategoryList
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
      />

      {/* Products Grid */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner size="lg" text="جاري تجهيز قائمة المنيو..." />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-[#15171c] rounded-3xl border border-white/5 max-w-md mx-auto">
            <div className="w-12 h-12 bg-[#20242e] text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black text-white">لا توجد نتائج مطابقة</h3>
            <p className="text-xs text-gray-400 mt-1">
              جرب البحث باسم صنف آخر أو تصفح بقية الأقسام.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                index={idx}
                onSelect={(prod) => setSelectedProduct(prod)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Product Details Modal */}
      <ProductDetails
        product={selectedProduct}
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
