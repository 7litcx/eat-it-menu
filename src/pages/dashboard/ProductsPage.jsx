import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, Star, Search } from 'lucide-react';
import { productsService } from '../../services/products.service';
import { categoriesService } from '../../services/categories.service';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { formatPrice } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ImageUploader from '../../components/common/ImageUploader';
import { useNotification } from '../../contexts/NotificationContext';

export default function ProductsPage() {
  const { notify, confirm } = useNotification();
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
        notify.success('تم تحديث بيانات الصنف بنجاح');
      } else {
        await productsService.createProduct(payload);
        notify.success('تمت إضافة الصنف الجديد بنجاح');
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error('Error saving product:', err);
      notify.error('تعذر حفظ الصنف: ' + (err.message || ''));
    }
  };

  const handleDeleteProduct = async (id) => {
    const confirmed = await confirm({
      title: 'حذف الصنف',
      message: 'هل أنت متأكد من حذف هذا الصنف من المنيو؟',
      confirmText: 'نعم، حذف الصنف',
      cancelText: 'إلغاء',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await productsService.deleteProduct(id);
      notify.success('تم حذف الصنف بنجاح');
      loadData();
    } catch (err) {
      console.error('Error deleting product:', err);
      notify.error('تعذر حذف الصنف: ' + (err.message || ''));
    }
  };

  const handleToggleAvailability = async (product) => {
    try {
      const nextStatus = !product.is_available;
      await productsService.updateProduct(product.id, {
        is_available: nextStatus,
      });
      notify.success(`تم تحديث حالة "${product.name}" إلى ${nextStatus ? 'متوفر' : 'غير متوفر'}`);
      loadData();
    } catch (err) {
      console.error('Error toggling availability:', err);
      notify.error('تعذر تحديث حالة التوفر');
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in-up font-cairo">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white">إدارة الأصناف والوجبات</h2>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            إضافة وتعديل أصناف المنيو، التحكم بالأسعار، وحالة التوفر في الصالة.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="bg-primary-500 hover:bg-primary-600 text-white font-black text-xs py-2.5 px-4 rounded-xl flex items-center space-x-2 space-x-reverse shadow-lg shadow-primary-500/20 active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة صنف جديد</span>
        </button>
      </div>

      {/* Search box */}
      <div className="bg-[#14161b] p-3 rounded-2xl border border-white/5 flex items-center space-x-2 space-x-reverse max-w-md shadow-md">
        <Search className="w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث عن وجبة أو برجر بالاسم..."
          className="w-full text-xs font-bold text-white outline-none bg-transparent placeholder:text-gray-500"
        />
      </div>

      {/* Products Table */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner text="جاري تحميل الأصناف..." />
        </div>
      ) : (
        <div className="bg-[#14161b] rounded-3xl border border-white/5 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#181a20] border-b border-white/5 text-gray-400 uppercase font-black">
                <tr>
                  <th className="py-4 px-4">الصنف</th>
                  <th className="py-4 px-4">التصنيف</th>
                  <th className="py-4 px-4">السعر</th>
                  <th className="py-4 px-4">الحالة</th>
                  <th className="py-4 px-4">مميز</th>
                  <th className="py-4 px-4 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-medium text-white">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3 space-x-reverse">
                        {p.image_url ? (
                          <img
                            src={p.image_url}
                            alt={p.name}
                            className="w-11 h-11 rounded-xl object-cover border border-white/5"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-[#1e222b] flex items-center justify-center text-gray-400 text-[10px]">
                            بدون صورة
                          </div>
                        )}
                        <div>
                          <span className="font-black text-white block">{p.name}</span>
                          <span className="text-[11px] text-gray-400 line-clamp-1 max-w-xs">
                            {p.description}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-300 font-bold">
                      {p.categories?.name || 'عام'}
                    </td>
                    <td className="py-3.5 px-4 font-black text-primary-500 text-sm">
                      {formatPrice(p.price)}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleAvailability(p)}
                        className={`inline-flex items-center space-x-1 space-x-reverse px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          p.is_available
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {p.is_available ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        <span>{p.is_available ? 'متوفر' : 'غير متوفر'}</span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      {p.is_featured ? (
                        <span className="inline-flex items-center space-x-1 space-x-reverse text-amber-400 font-bold">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>نعم</span>
                        </span>
                      ) : (
                        <span className="text-gray-500">لا</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center space-x-2 space-x-reverse">
                        <button
                          onClick={() => handleOpenModal(p)}
                          className="p-1.5 text-gray-400 hover:text-primary-500 hover:bg-primary-500/10 rounded-lg transition-colors"
                          title="تعديل"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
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
            <label className="text-xs font-bold text-gray-300 block">اسم الصنف *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="مثلاً: دبل تشيز برجر"
              className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-300 block">التصنيف</label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500"
              >
                <option value="" className="bg-[#1a1d24] text-white">بدون تصنيف</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#1a1d24] text-white">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-300 block">السعر (ريال) *</label>
              <input
                type="number"
                step="0.5"
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="مثلاً: 35"
                className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-300 block">الوصف والمكونات</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="شريحة لحم مشوية، جبن شيدر، صوص خاص..."
              className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white p-2.5 outline-none focus:border-primary-500 resize-none"
            />
          </div>

          <ImageUploader
            value={formData.image_url}
            onChange={(url) => setFormData({ ...formData, image_url: url })}
            folder="products"
            label="صورة الصنف"
          />

          <div className="flex items-center space-x-6 space-x-reverse pt-2">
            <label className="flex items-center space-x-2 space-x-reverse text-xs font-bold text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_available}
                onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                className="rounded text-primary-500 focus:ring-primary-400"
              />
              <span>متوفر للطلب</span>
            </label>

            <label className="flex items-center space-x-2 space-x-reverse text-xs font-bold text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_featured}
                onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                className="rounded text-primary-500 focus:ring-primary-400"
              />
              <span>صنف مميز (Featured)</span>
            </label>
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end space-x-2 space-x-reverse">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:bg-white/5"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-black bg-primary-500 hover:bg-primary-600 text-white shadow-md shadow-primary-500/25"
            >
              حفظ الصنف
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
