import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { categoriesService } from '../../services/categories.service';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function CategoriesPage() {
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
      } else {
        await categoriesService.createCategory(payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      // Local fallback
      if (editingCategory) {
        setCategories((prev) =>
          prev.map((c) => (c.id === editingCategory.id ? { ...c, ...formData } : c))
        );
      } else {
        setCategories((prev) => [...prev, { id: 'cat-' + Date.now(), ...formData }]);
      }
      setIsModalOpen(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا التصنيف؟')) return;
    try {
      await categoriesService.deleteCategory(id);
      loadData();
    } catch {
      setCategories((prev) => prev.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900">إدارة تصنيفات المنيو</h2>
          <p className="text-xs text-gray-500 mt-1">
            إضافة أقسام الطعام الرئيسية، وترتيب ظهورها في قائمة العميل.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => handleOpenModal()}
          className="flex items-center space-x-2 space-x-reverse font-bold shadow-md shadow-primary-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة تصنيف جديد</span>
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner text="جاري تحميل التصنيفات..." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-3xl border border-gray-100 p-5 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3 space-x-reverse">
                  {cat.image_url ? (
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      className="w-12 h-12 rounded-2xl object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-orange-50 text-primary-600 flex items-center justify-center font-bold">
                      {cat.name[0]}
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">{cat.name}</h4>
                    <span className="text-[11px] text-gray-400">ترتيب العرض: {cat.display_order}</span>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    cat.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {cat.is_active ? 'نشط' : 'معطل'}
                </span>
              </div>

              {cat.description && (
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                  {cat.description}
                </p>
              )}

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end space-x-2 space-x-reverse">
                <button
                  onClick={() => handleOpenModal(cat)}
                  className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-orange-50 rounded-lg transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(cat.id)}
                  className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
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
            <label className="text-xs font-bold text-gray-700 block">اسم التصنيف *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="مثلاً: برجر وساندوتشات"
              className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 block">الوصف</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="وصف مختصر للقسم..."
              className="w-full text-xs rounded-xl border border-gray-200 p-2.5 outline-none focus:border-primary-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">ترتيب العرض</label>
              <input
                type="number"
                value={formData.display_order}
                onChange={(e) => setFormData({ ...formData, display_order: e.target.value })}
                className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">رابط صورة التصنيف</label>
              <input
                type="url"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                placeholder="https://..."
                className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-center space-x-2 space-x-reverse text-xs font-bold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="rounded text-primary-500 focus:ring-primary-400"
              />
              <span>تفعيل هذا التصنيف في المنيو</span>
            </label>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end space-x-2 space-x-reverse">
            <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
              إلغاء
            </Button>
            <Button variant="primary" size="sm" type="submit">
              حفظ التصنيف
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
