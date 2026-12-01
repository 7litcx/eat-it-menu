import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { categoriesService } from '../../services/categories.service';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ImageUploader from '../../components/common/ImageUploader';
import { useNotification } from '../../contexts/NotificationContext';

export default function CategoriesPage() {
  const { notify, confirm } = useNotification();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image_url: '',
    display_order: 1,
    is_active: true,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await categoriesService.getAllCategories();
      setCategories(data);
    } catch {
      console.warn('Using local fallback for categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.name || '',
        description: category.description || '',
        image_url: category.image_url || '',
        display_order: category.display_order || 1,
        is_active: category.is_active ?? true,
      });
    } else {
      setEditingCategory(null);
      setFormData({
        name: '',
        description: '',
        image_url: '',
        display_order: (categories.length || 0) + 1,
        is_active: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        display_order: parseInt(formData.display_order, 10) || 0,
      };

      if (editingCategory) {
        await categoriesService.updateCategory(editingCategory.id, payload);
        notify.success('تم تحديث التصنيف بنجاح');
      } else {
        await categoriesService.createCategory(payload);
        notify.success('تم إضافة التصنيف بنجاح');
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error('Error saving category:', err);
      notify.error('تعذر حفظ التصنيف: ' + (err.message || ''));
    }
  };

  const handleDelete = async (id) => {
    const confirmed = await confirm({
      title: 'حذف التصنيف',
      message: 'هل أنت متأكد من حذف هذا التصنيف؟ قد يؤثر ذلك على عرض الوجبات المرتبطة به.',
      confirmText: 'نعم، حذف التصنيف',
      cancelText: 'إلغاء',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await categoriesService.deleteCategory(id);
      notify.success('تم حذف التصنيف بنجاح');
      loadData();
    } catch (err) {
      console.error('Error deleting category:', err);
      notify.error('تعذر حذف التصنيف: ' + (err.message || ''));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up font-cairo">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white">إدارة تصنيفات المنيو</h2>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            إضافة أقسام الطعام الرئيسية، وترتيب ظهورها في قائمة العميل.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="bg-primary-500 hover:bg-primary-600 text-white font-black text-xs py-2.5 px-4 rounded-xl flex items-center space-x-2 space-x-reverse shadow-lg shadow-primary-500/20 active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة تصنيف جديد</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner text="جاري تحميل التصنيفات..." />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-[#14161b] hover:bg-[#181b22] rounded-3xl border border-white/5 hover:border-primary-500/30 p-5 shadow-xl flex flex-col justify-between space-y-4 transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3 space-x-reverse">
                  {cat.image_url ? (
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      className="w-12 h-12 rounded-2xl object-cover border border-white/5"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-primary-500/10 border border-primary-500/20 text-primary-500 flex items-center justify-center font-black">
                      {cat.name[0]}
                    </div>
                  )}
                  <div>
                    <h4 className="font-black text-white text-sm">{cat.name}</h4>
                    <span className="text-[11px] font-bold text-gray-400">الترتيب: {cat.display_order}</span>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                    cat.is_active 
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' 
                      : 'bg-gray-500/15 text-gray-400 border-white/10'
                  }`}
                >
                  {cat.is_active ? 'نشط' : 'معطل'}
                </span>
              </div>

              {cat.description && (
                <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed font-medium">
                  {cat.description}
                </p>
              )}

              <div className="pt-3 border-t border-white/5 flex items-center justify-end space-x-2 space-x-reverse">
                <button
                  onClick={() => handleOpenModal(cat)}
                  className="p-1.5 text-gray-400 hover:text-primary-500 hover:bg-primary-500/10 rounded-lg transition-colors"
                  title="تعديل"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(cat.id)}
                  className="p-1.5 text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                  title="حذف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'تعديل التصنيف' : 'إضافة تصنيف جديد'}
      >
        <form onSubmit={handleSave} className="space-y-4 text-right">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-300 block">اسم التصنيف *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="مثلاً: برجر وساندوتشات"
              className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-300 block">الوصف</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="وصف مختصر للقسم..."
              className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white p-2.5 outline-none focus:border-primary-500 resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-300 block">ترتيب العرض</label>
            <input
              type="number"
              value={formData.display_order}
              onChange={(e) => setFormData({ ...formData, display_order: e.target.value })}
              className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500"
            />
          </div>

          <ImageUploader
            value={formData.image_url}
            onChange={(url) => setFormData({ ...formData, image_url: url })}
            folder="categories"
            label="صورة التصنيف"
          />

          <div className="pt-2">
            <label className="flex items-center space-x-2 space-x-reverse text-xs font-bold text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="rounded text-primary-500 focus:ring-primary-400"
              />
              <span>تفعيل هذا التصنيف في المنيو</span>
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
              حفظ التصنيف
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
