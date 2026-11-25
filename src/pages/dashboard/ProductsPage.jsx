import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, Star, Search } from 'lucide-react';
import { productsService } from '../../services/products.service';
import { categoriesService } from '../../services/categories.service';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { formatPrice } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [search, setSearch] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category_id: '',
    price: '',
    image_url: '',
    is_available: true,
    is_featured: false,
    display_order: 1,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [prods, cats] = await Promise.all([
        productsService.getAllProducts(),
        categoriesService.getAllCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      console.warn('Using local fallback for products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name || '',
        description: product.description || '',
        category_id: product.category_id || '',
        price: product.price || '',
        image_url: product.image_url || '',
        is_available: product.is_available ?? true,
        is_featured: product.is_featured ?? false,
        display_order: product.display_order || 1,
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        category_id: categories[0]?.id || '',
        price: '',
        image_url: '',
        is_available: true,
        is_featured: false,
        display_order: (products.length || 0) + 1,
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        display_order: parseInt(formData.display_order, 10) || 0,
      };

      if (editingProduct) {
        await productsService.updateProduct(editingProduct.id, payload);
      } else {
        await productsService.createProduct(payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error('Error saving product:', err);
      // Local fallback for demo
      if (editingProduct) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editingProduct.id ? { ...p, ...formData } : p))
        );
      } else {
        setProducts((prev) => [
          ...prev,
          { id: 'prod-' + Date.now(), ...formData, price: parseFloat(formData.price) },
        ]);
      }
      setIsModalOpen(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الصنف؟')) return;
    try {
      await productsService.deleteProduct(id);
      loadData();
    } catch (e) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleToggleAvailability = async (product) => {
    try {
      await productsService.updateProduct(product.id, {
        is_available: !product.is_available,
      });
      loadData();
    } catch {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, is_available: !p.is_available } : p
        )
      );
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900">إدارة الأصناف والوجبات</h2>
          <p className="text-xs text-gray-500 mt-1">
            إضافة وتعديل أصناف المنيو، التحكم بالأسعار، وحالة التوفر في الصالة.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => handleOpenModal()}
          className="flex items-center space-x-2 space-x-reverse font-bold shadow-md shadow-primary-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة صنف جديد</span>
        </Button>
      </div>

      {/* Search box */}
      <div className="bg-white p-3 rounded-2xl border border-gray-100 flex items-center space-x-2 space-x-reverse max-w-md">
        <Search className="w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث عن صنف بالاسم..."
          className="w-full text-xs outline-none bg-transparent"
        />
      </div>

      {/* Products Table */}
      {loading ? (
        <LoadingSpinner text="جاري تحميل الأصناف..." />
      ) : (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase font-bold">
                <tr>
                  <th className="py-3.5 px-4">الصنف</th>
                  <th className="py-3.5 px-4">التصنيف</th>
                  <th className="py-3.5 px-4">السعر</th>
                  <th className="py-3.5 px-4">الحالة</th>
                  <th className="py-3.5 px-4">مميز</th>
                  <th className="py-3.5 px-4 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3 space-x-reverse">
                        {p.image_url ? (
                          <img
                            src={p.image_url}
                            alt={p.name}
                            className="w-10 h-10 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 text-[10px]">
                            بدون صورة
                          </div>
                        )}
                        <div>
                          <span className="font-bold text-gray-900 block">{p.name}</span>
                          <span className="text-[11px] text-gray-400 line-clamp-1 max-w-xs">
                            {p.description}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-600">
                      {p.categories?.name || 'عام'}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-primary-600">
                      {formatPrice(p.price)}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleAvailability(p)}
                        className={`inline-flex items-center space-x-1 space-x-reverse px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          p.is_available
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {p.is_available ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        <span>{p.is_available ? 'متوفر' : 'غير متوفر'}</span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      {p.is_featured ? (
                        <span className="inline-flex items-center space-x-1 space-x-reverse text-amber-500 font-bold">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>نعم</span>
                        </span>
                      ) : (
                        <span className="text-gray-400">لا</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center space-x-1 space-x-reverse">
                        <button
                          onClick={() => handleOpenModal(p)}
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-orange-50 rounded-lg transition-colors"
                          title="تعديل"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'تعديل الصنف' : 'إضافة صنف جديد'}
      >
        <form onSubmit={handleSaveProduct} className="space-y-4 text-right">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 block">اسم الصنف *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="مثلاً: دبل تشيز برجر"
              className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">التصنيف</label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500 bg-white"
              >
                <option value="">بدون تصنيف</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">السعر (ر.س) *</label>
              <input
                type="number"
                step="0.5"
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="25.00"
                className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 block">الوصف والمكونات</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="شريحة لحم مشوية، جبن شيدر، صوص خاص..."
              className="w-full text-xs rounded-xl border border-gray-200 p-2.5 outline-none focus:border-primary-500 resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 block">رابط الصورة (URL)</label>
            <input
              type="url"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500"
            />
          </div>

          <div className="flex items-center space-x-6 space-x-reverse pt-2">
            <label className="flex items-center space-x-2 space-x-reverse text-xs font-bold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_available}
                onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                className="rounded text-primary-500 focus:ring-primary-400"
              />
              <span>متوفر للطلب</span>
            </label>

            <label className="flex items-center space-x-2 space-x-reverse text-xs font-bold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_featured}
                onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                className="rounded text-primary-500 focus:ring-primary-400"
              />
              <span>صنف مميز (Featured)</span>
            </label>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end space-x-2 space-x-reverse">
            <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
              إلغاء
            </Button>
            <Button variant="primary" size="sm" type="submit">
              حفظ الصنف
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
