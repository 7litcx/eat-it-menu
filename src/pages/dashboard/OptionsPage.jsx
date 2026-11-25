import React, { useState } from 'react';
import { Plus, SlidersHorizontal, Trash2, Edit2, CheckCircle2 } from 'lucide-react';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { formatPrice } from '../../utils/formatters';

const INITIAL_GROUPS = [
  {
    id: 'grp-1',
    name: 'حجم الوجبة',
    selection_type: 'single',
    is_required: true,
    min_selections: 1,
    max_selections: 1,
    option_values: [
      { id: 'v-1', name: 'ساندوتش فقط', additional_price: 0, is_available: true },
      { id: 'v-2', name: 'وجبة كاملة (بطاطس ومشروب)', additional_price: 10, is_available: true },
    ],
  },
  {
    id: 'grp-2',
    name: 'إضافات الجبن والصوصات',
    selection_type: 'multiple',
    is_required: false,
    min_selections: 0,
    max_selections: 3,
    option_values: [
      { id: 'v-3', name: 'شريحة جبن شيدر إضافية', additional_price: 3, is_available: true },
      { id: 'v-4', name: 'صوص الترافل الخاص', additional_price: 4, is_available: true },
      { id: 'v-5', name: 'هالبينو حار', additional_price: 2, is_available: true },
    ],
  },
];

export default function OptionsPage() {
  const [groups, setGroups] = useState(INITIAL_GROUPS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    selection_type: 'single',
    is_required: false,
    min_selections: 0,
    max_selections: 1,
  });

  const handleOpenModal = (grp = null) => {
    if (grp) {
      setEditingGroup(grp);
      setFormData({
        name: grp.name,
        selection_type: grp.selection_type,
        is_required: grp.is_required,
        min_selections: grp.min_selections,
        max_selections: grp.max_selections,
      });
    } else {
      setEditingGroup(null);
      setFormData({
        name: '',
        selection_type: 'single',
        is_required: false,
        min_selections: 0,
        max_selections: 1,
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveGroup = (e) => {
    e.preventDefault();
    if (editingGroup) {
      setGroups((prev) =>
        prev.map((g) => (g.id === editingGroup.id ? { ...g, ...formData } : g))
      );
    } else {
      setGroups((prev) => [
        ...prev,
        { id: 'grp-' + Date.now(), ...formData, option_values: [] },
      ]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteGroup = (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه المجموعة؟')) return;
    setGroups((prev) => prev.filter((g) => g.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900">مجموعات الإضافات والخيارات</h2>
          <p className="text-xs text-gray-500 mt-1">
            إدارة مجموعات التخصيص (مثل الأحجام، الصوصات، درجات الاستواء) وربطها بالوجبات.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => handleOpenModal()}
          className="flex items-center space-x-2 space-x-reverse font-bold shadow-md shadow-primary-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مجموعة جديدة</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {groups.map((group) => (
          <div
            key={group.id}
            className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs space-y-4"
          >
            <div className="flex items-start justify-between pb-3 border-b border-gray-100">
              <div>
                <h4 className="font-bold text-gray-900 text-base">{group.name}</h4>
                <div className="flex items-center space-x-2 space-x-reverse text-xs text-gray-400 mt-1">
                  <span>نوع الاختيار: {group.selection_type === 'single' ? 'خيار واحد (Radio)' : 'متعدد (Checkboxes)'}</span>
                  <span>•</span>
                  <span>{group.is_required ? 'إجباري' : 'اختياري'}</span>
                </div>
              </div>

              <div className="flex items-center space-x-1 space-x-reverse">
                <button
                  onClick={() => handleOpenModal(group)}
                  className="p-1.5 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-orange-50"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteGroup(group.id)}
                  className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Values */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-500 block">الخيارات والأسعار الإضافية:</span>
              <div className="space-y-1.5">
                {(group.option_values || []).map((val) => (
                  <div
                    key={val.id}
                    className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl text-xs"
                  >
                    <span className="font-medium text-gray-800">{val.name}</span>
                    <span className="font-bold text-primary-600">
                      {Number(val.additional_price) > 0
                        ? `+${formatPrice(val.additional_price)}`
                        : 'مجاناً'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingGroup ? 'تعديل مجموعة الإضافات' : 'إضافة مجموعة جديدة'}
      >
        <form onSubmit={handleSaveGroup} className="space-y-4 text-right">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 block">اسم المجموعة *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="مثلاً: درجة الاستواء، إضافات الجبن..."
              className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">طريقة الاختيار</label>
              <select
                value={formData.selection_type}
                onChange={(e) => setFormData({ ...formData, selection_type: e.target.value })}
                className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500 bg-white"
              >
                <option value="single">خيار واحد فقط (Single)</option>
                <option value="multiple">خيارات متعددة (Multiple)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">أقصى حد للاختيارات</label>
              <input
                type="number"
                min="1"
                value={formData.max_selections}
                onChange={(e) => setFormData({ ...formData, max_selections: parseInt(e.target.value, 10) || 1 })}
                className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-center space-x-2 space-x-reverse text-xs font-bold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_required}
                onChange={(e) => setFormData({ ...formData, is_required: e.target.checked })}
                className="rounded text-primary-500 focus:ring-primary-400"
              />
              <span>إلزام العميل بالاختيار قبل الإضافة للسلة</span>
            </label>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end space-x-2 space-x-reverse">
            <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
              إلغاء
            </Button>
            <Button variant="primary" size="sm" type="submit">
              حفظ
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
