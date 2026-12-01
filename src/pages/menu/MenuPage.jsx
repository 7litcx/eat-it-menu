import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Plus, Sparkles, Flame, Check, Utensils } from 'lucide-react';
import { categoriesService } from '../../services/categories.service';
import { productsService } from '../../services/products.service';
import ProductDetails from '../../components/menu/ProductDetails';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function MenuPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [cats, prods] = await Promise.allSettled([
          categoriesService.getActiveCategories(),
          productsService.getAllProducts(),
        ]);

        if (cats.status === 'fulfilled' && cats.value) {
          setCategories(cats.value);
        }

        if (prods.status === 'fulfilled' && prods.value) {
          const availableProds = prods.value.filter((p) => p.is_available);
          setFeaturedProducts(availableProds.slice(0, 8));
        }
      } catch (err) {
        console.error('Error loading menu data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-12 animate-fade-in font-cairo">
      {/* 1. Panoramic Modern Web Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#14161b] via-[#1a1d24] to-[#14161b] border border-white/5 shadow-2xl p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Text Content & CTAs (Below Logo on Mobile, Right on Desktop) */}
          <div className="lg:col-span-7 order-2 lg:order-1 space-y-4 sm:space-y-6 text-center lg:text-right">
            <div className="inline-flex items-center space-x-2 space-x-reverse px-3 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-xs font-black">
              <Flame className="w-3.5 h-3.5 text-primary-500" />
              <span>طازج ومقرمش يومياً</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white leading-tight">
              مذاق لا يُقاوم <br />
              <span className="text-primary-500">في كل لقمة</span>
            </h1>

            <p className="text-xs sm:text-base text-gray-300 font-medium max-w-xl mx-auto lg:mx-0 leading-relaxed">
              دجاج مقرمش ذهبي بتتبيلة سرية حصرية، وبرجر اللحم الأنجوس المشوي مع صلصاتنا الخاصة والجبن الذائب.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                onClick={() => {
                  const target = document.getElementById('menu-categories-section');
                  if (target) target.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-primary-500 hover:bg-primary-600 text-white font-black text-xs sm:text-sm py-3.5 px-8 rounded-2xl flex items-center space-x-2 space-x-reverse shadow-xl shadow-primary-500/25 active:scale-95 transition-all"
              >
                <span>تصفح قائمة الطعام</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Hero Banner Logo Showcase (On Top on Mobile, Left on Desktop) */}
          <div className="lg:col-span-5 order-1 lg:order-2 relative flex items-center justify-center">
            <div className="relative w-56 h-56 sm:w-72 sm:h-72 rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-[#0d0e12] flex items-center justify-center p-4 group">
              <div className="absolute inset-0 bg-primary-500/10 blur-2xl rounded-full pointer-events-none" />
              <img
                src="/logo.jpg"
                alt="Eat it Fried Chicken & Burgers"
                className="relative z-10 w-full h-full object-contain rounded-2xl transform group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Menu Categories Section */}
      <div id="menu-categories-section" className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-primary-500 block">الأقسام الرئيسية</span>
            <h2 className="text-xl sm:text-2xl font-black text-white">تصنيفات المنيو</h2>
          </div>
          <span className="text-xs text-gray-400 font-bold">
            اختر القسم لعرض وجباته
          </span>
        </div>

        {loading ? (
          <div className="py-16">
            <LoadingSpinner text="جاري تحميل تصنيفات المنيو..." />
          </div>
        ) : categories.length === 0 ? (
          <div className="bg-[#14161b] rounded-3xl border border-white/5 p-12 text-center space-y-3">
            <Utensils className="w-10 h-10 text-gray-500 mx-auto" />
            <h4 className="text-sm font-black text-white">لا توجد تصنيفات منيو مسجلة حالياً</h4>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                onClick={() => navigate(`/menu/category/${cat.id}`)}
                className="group cursor-pointer bg-[#14161b] hover:bg-[#191c24] border border-white/5 hover:border-primary-500/40 rounded-3xl p-4 flex flex-col justify-between transition-all duration-300 active:scale-95 shadow-xl hover:shadow-primary-500/10 text-center relative overflow-hidden"
              >
                <div className="w-full h-28 sm:h-32 rounded-2xl overflow-hidden bg-[#0c0d10] border border-white/5 mb-3 relative">
                  <img
                    src={cat.image_url || '/menu-items/crispy-chicken-burger-meal.webp'}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                <div className="space-y-1">
                  <h3 className="font-black text-sm text-white group-hover:text-primary-400 transition-colors">
                    {cat.name}
                  </h3>
                  {cat.description && (
                    <p className="text-[11px] text-gray-400 font-medium line-clamp-1">
                      {cat.description}
                    </p>
                  )}
                </div>

                <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-center space-x-1 space-x-reverse text-[11px] font-black text-primary-500 opacity-90 group-hover:opacity-100">
                  <span>استعراض الوجبات</span>
                  <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Featured Best-Sellers Grid */}
      {featuredProducts.length > 0 && (
        <div className="space-y-6 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-primary-500 block">الأكثر طلباً</span>
              <h2 className="text-xl sm:text-2xl font-black text-white">وجبات مميزة ومختارة</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredProducts.map((item) => {
              const price = Number(item.price) || 0;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedProduct(item)}
                  className="group cursor-pointer bg-[#14161b] hover:bg-[#181b22] border border-white/5 hover:border-primary-500/30 rounded-2xl p-4 flex flex-col justify-between transition-all duration-200 active:scale-98 shadow-lg hover:shadow-primary-500/5"
                >
                  <div className="w-full h-36 rounded-xl overflow-hidden bg-[#0c0d10] border border-white/10 mb-3 relative">
                    <img
                      src={item.image_url || '/menu-items/crispy-chicken-burger-meal.webp'}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>

                  <div className="space-y-1.5 flex-1">
                    <h3 className="font-black text-sm text-white group-hover:text-primary-400 transition-colors">
                      {item.name}
                    </h3>
                    {item.description && (
                      <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-2 border-t border-white/5">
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
              );
            })}
          </div>
        </div>
      )}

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
