import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { productsService } from '../../services/products.service';
import ProductDetails from '../../components/menu/ProductDetails';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await productsService.getProductById(id);
        setProduct(data);
      } catch (err) {
        console.error('Error loading product:', err);
      } finally {
        setLoading(false);
      }
    }
    if (id) load();
  }, [id]);

  if (loading) {
    return (
      <div className="py-20">
        <LoadingSpinner text="جاري تحميل تفاصيل الصنف..." />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 text-center bg-white rounded-3xl border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-2">الصنف غير موجود</h3>
        <p className="text-sm text-gray-500 mb-6">ربما تم حذف هذا الصنف أو تغييره.</p>
        <button
          onClick={() => navigate('/menu')}
          className="inline-flex items-center space-x-2 space-x-reverse text-primary-600 font-bold text-sm"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للمنيو</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <ProductDetails
        product={product}
        isOpen={true}
        onClose={() => navigate('/menu')}
      />
    </div>
  );
}
