import React, { useState, useEffect } from 'react';
import { Search, Sparkles } from 'lucide-react';
import CategoryList from '../../components/menu/CategoryList';
import ProductCard from '../../components/menu/ProductCard';
import ProductDetails from '../../components/menu/ProductDetails';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { categoriesService } from '../../services/categories.service';
import { productsService } from '../../services/products.service';

// Fallback demo categories & products if Supabase tables are not populated yet
const FALLBACK_CATEGORIES = [
  { id: 'cat-1', name: 'البرجر والساندوتشات' },
  { id: 'cat-2', name: 'البيتزا الإيطالية' },
  { id: 'cat-3', name: 'المقبلات والبطاطس' },
  { id: 'cat-4', name: 'المشروبات والعصائر' },
];

const FALLBACK_PRODUCTS = [
  {
    id: 'prod-1',
    category_id: 'cat-1',
    name: 'كلاسيك سماش برجر',
    description: 'شريحتان من لحم الأنجوس الطازج مع الجبن الأمريكي الذائب وصوص البرجر الخاص وقطع المخلل داخل خبز البريوش الطري',
    price: 32.0,
    image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    is_featured: true,
    is_available: true,
    product_option_groups: [
      {
        option_groups: {
          id: 'og-1',
          name: 'حجم الوجبة',
          selection_type: 'single',
          is_required: true,
          min_selections: 1,
          max_selections: 1,
          option_values: [
            { id: 'ov-1', name: 'ساندوتش فقط', additional_price: 0, is_available: true },
            { id: 'ov-2', name: 'وجبة كاملة (مع بطاطس ومشروب)', additional_price: 10, is_available: true },
          ],
        },
      },
      {
        option_groups: {
          id: 'og-2',
          name: 'إضافات الجبن والصوص',
          selection_type: 'multiple',
          is_required: false,
          min_selections: 0,
          max_selections: 3,
          option_values: [
            { id: 'ov-3', name: 'جبنة شيدر إضافية', additional_price: 3, is_available: true },
            { id: 'ov-4', name: 'صوص ترافل خاص', additional_price: 4, is_available: true },
            { id: 'ov-5', name: 'هالبينو حار', additional_price: 2, is_available: true },
          ],
        },
      },
    ],
  },
  {
    id: 'prod-2',
    category_id: 'cat-1',
    name: 'برجر الدجاج المقرمش الحار',
    description: 'صدر دجاج مقلي مقرمش مع صوص سريراتشا الحار، سلطة ملفوف طازجة، وجبن الشيدر',
    price: 28.0,
    image_url: 'https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?w=600&auto=format&fit=crop&q=80',
    is_featured: true,
    is_available: true,
    product_option_groups: [],
  },
  {
    id: 'prod-3',
    category_id: 'cat-2',
    name: 'بيتزا مارجريتا نابوليتان',
    description: 'صلصة طماطم سان مارزانو، جبنة موزاريلا طازجة، ريحان إيطالي، وزيت زيتون بكر ممتاز',
    price: 42.0,
    image_url: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600&auto=format&fit=crop&q=80',
    is_featured: false,
    is_available: true,
    product_option_groups: [],
  },
  {
    id: 'prod-4',
    category_id: 'cat-3',
    name: 'بطاطس مقرمشة بالجبن والبيكون',
    description: 'بطاطس ذهبية مغطاة بصلصة الجبن الذائبة وقطع البيكون البقري المقرمش',
    price: 19.0,
    image_url: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&auto=format&fit=crop&q=80',
    is_featured: true,
    is_available: true,
    product_option_groups: [],
  },
  {
    id: 'prod-5',
    category_id: 'cat-4',
    name: 'موهيتو ليمون ونعناع مثلج',
    description: 'عصير ليمون طازج منعش مع أوراق النعناع ومكعبات الثلج والصودا',
    price: 14.0,
    image_url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80',
    is_featured: false,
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

  // Filter products by selected category and search term
  const filteredProducts = products.filter((prod) => {
    const matchesCategory = selectedCategoryId ? prod.category_id === selectedCategoryId : true;
    const matchesSearch = searchQuery
      ? prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.description?.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesCategory && matchesSearch;
  });

  return (
    <div>
      {/* Hero Banner with Search */}
      <div className="bg-white border-b border-gray-100 py-6 px-4">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="max-w-xl">
            <span className="inline-flex items-center space-x-1 space-x-reverse text-xs font-bold text-primary-600 bg-orange-50 px-2.5 py-1 rounded-full mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>مرحبا بكم في مطعمنا</span>
            </span>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">
              استكشف أشهى الأطباق واطلب مباشرة
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              اختر أصنافك المفضلة وحدد رقم طاولتك، وسيقوم فريقنا بتحضير طلبك على الفور.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative max-w-md">
            <Search className="w-5 h-5 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن وجبة، برجر، مشروب..."
              className="w-full bg-gray-50 text-sm rounded-2xl pr-11 pl-4 py-3 border border-gray-200 focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all placeholder:text-gray-400"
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
      <div className="max-w-5xl mx-auto px-4 py-6">
        {loading ? (
          <LoadingSpinner size="lg" text="جاري تحميل قائمة المنيو..." />
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-gray-100">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">لا توجد نتائج مطابقة</h3>
            <p className="text-xs text-gray-500 mt-1">
              جرب البحث بكلمات أخرى أو اختر تصنيفاً مختلفاً.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={(prod) => setSelectedProduct(prod)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Product Details Customization Modal */}
      <ProductDetails
        product={selectedProduct}
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
