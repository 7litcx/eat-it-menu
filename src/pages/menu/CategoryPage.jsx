import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronRight, Plus, Utensils, ArrowLeft } from 'lucide-react';
import { productsService } from '../../services/products.service';
import { categoriesService } from '../../services/categories.service';
import ProductDetails from '../../components/menu/ProductDetails';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function CategoryPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [cats, prods] = await Promise.allSettled([
          categoriesService.getActiveCategories(),
          productsService.getProductsByCategory(id),
        ]);

        if (cats.status === 'fulfilled' && cats.value) {
          const matchedCat = cats.value.find((c) => c.id === id);
          if (matchedCat) setCategory(matchedCat);
        }

        if (prods.status === 'fulfilled' && prods.value) {
          setProducts(prods.value);
        } else {
          setProducts([]);
        }
      } catch (err) {
        console.error('Failed to load category products:', err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id]);

  return (
    <div className="space-y-8 animate-fade-in font-cairo">
      {/* 1. Breadcrumbs & Top Navigation */}
      <div className="flex items-center justify-between pb-2 border-b border-white/5">
        <div className="flex items-center space-x-2 space-x-reverse text-xs font-bold text-gray-400">
          <Link to="/menu" className="hover:text-white transition-colors">قائمة الطعام</Link>
          <span>/</span>
          <span className="text-primary-500 font-black">{category?.name || 'القسم'}</span>
        </div>

        <button
          onClick={() => navigate('/menu')}
          className="inline-flex items-center space-x-1.5 space-x-reverse text-xs font-bold text-gray-400 hover:text-white transition-colors"
        >
          <span>العودة للأقسام</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Responsive Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#14161b] shadow-2xl h-48 sm:h-64 lg:h-72">
        <img
          src={category?.image_url || '/menu-items/crispy-chicken-burger-meal.webp'}
          alt={category?.name || 'التصنيف'}
          className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-6 sm:p-8">
          <span className="text-[11px] font-bold text-primary-400 tracking-wider block mb-1">
            Eat it™ Specialties
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-white">
            {category?.name || 'قائمة الوجبات'}
          </h1>
          {category?.description && (
            <p className="text-xs sm:text-sm text-gray-300 mt-1 max-w-xl line-clamp-2">
              {category.description}
            </p>
          )}
        </div>
      </div>

      {/* 3. Products Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-black text-white flex items-center space-x-2 space-x-reverse">
            <span className="w-2.5 h-2.5 rounded-full bg-primary-500" />
            <span>الوجبات المتاحة ({products.length})</span>
          </h2>
        </div>

        {loading ? (
          <div className="py-20">
            <LoadingSpinner text="جاري تحميل وجبات هذا القسم..." />
          </div>
        ) : products.length === 0 ? (
          <div className="bg-[#14161b] rounded-3xl border border-white/5 p-12 text-center space-y-4 shadow-xl">
            <div className="w-16 h-16 bg-[#1a1d24] text-gray-500 rounded-2xl flex items-center justify-center mx-auto border border-white/5">
              <Utensils className="w-8 h-8 text-primary-500" />
            </div>
            <h3 className="text-base font-black text-white">لا توجد أصناف مسجلة في هذا القسم حالياً</h3>
            <p className="text-xs text-gray-400 max-w-md mx-auto">
              سيتم إضافة وجبات جديدة قريباً لهذا القسم. يمكنك تصفح باقي أقسام القائمة الآن.
            </p>
            <Link
              to="/menu"
              className="inline-flex items-center space-x-2 space-x-reverse bg-primary-500 hover:bg-primary-600 text-white font-black text-xs px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-500/25 active:scale-95"
            >
              <span>تصفح باقي أقسام القائمة</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((item) => {
              const price = Number(item.price) || 0;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedProduct(item)}
                  className="group cursor-pointer bg-[#14161b] hover:bg-[#181b22] border border-white/5 hover:border-primary-500/30 rounded-2xl p-4 flex items-center justify-between transition-all duration-200 active:scale-98 shadow-lg hover:shadow-primary-500/5"
                >
                  {/* Product Details (Text & Price) */}
                  <div className="flex-1 space-y-2 pr-2 text-right">
                    <div>
                      <h3 className="font-black text-sm text-white group-hover:text-primary-400 transition-colors">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="text-xs text-gray-400 line-clamp-2 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-base font-black text-white">
                        {price} <span className="text-xs text-primary-500 font-bold">ريال</span>
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProduct(item);
                        }}
                        className="w-8 h-8 rounded-full bg-primary-500 hover:bg-primary-600 text-white flex items-center justify-center transition-all shadow-md shadow-primary-500/20 active:scale-90"
                        title="اختيار الصنف"
                      >
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>

                  {/* Food Image */}
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-[#0c0d10] border border-white/10 shrink-0 relative mr-3">
                    <img
                      src={item.image_url || '/menu-items/crispy-chicken-burger-meal.webp'}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Product Details Modal Drawer */}
      {selectedProduct && (
        <ProductDetails
          product={selectedProduct}
          isOpen={!!selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
