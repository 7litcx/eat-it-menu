import React, { useState, useEffect } from 'react';
import { Plus, SlidersHorizontal, Trash2, Edit2, CheckCircle2, RefreshCw, Layers } from 'lucide-react';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { optionsService } from '../../services/options.service';
import { useNotification } from '../../contexts/NotificationContext';

export default function OptionsPage() {
  const { notify, confirm } = useNotification();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);

  // Modal for adding a value to a group
  const [isValueModalOpen, setIsValueModalOpen] = useState(false);
  const [targetGroupId, setTargetGroupId] = useState(null);
  const [valueFormData, setValueFormData] = useState({
    name: '',
    additional_price: 0,
    is_available: true,
  });

  const [formData, setFormData] = useState({
    name: '',
    selection_type: 'single',
    is_required: false,
    min_selections: 0,
    max_selections: 1,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await optionsService.getAllOptionGroups();
      setGroups(data);
    } catch (err) {
      console.error('Failed to load option groups:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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

  const handleSaveGroup = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      setSaving(true);
      if (editingGroup) {
        await optionsService.updateOptionGroup(editingGroup.id, formData);
        notify.success('تم تحديث مجموعة الإضافات بنجاح');
      } else {
        await optionsService.createOptionGroup(formData);
        notify.success('تم إنشاء مجموعة الإضافات الجديدة بنجاح');
      }
      await loadData();
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving group:', err);
      notify.error('حدث خطأ أثناء حفظ المجموعة: ' + (err.message || ''));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGroup = async (id) => {
    const confirmed = await confirm({
      title: 'حذف مجموعة الإضافات',
      message: 'هل أنت متأكد من حذف هذه المجموعة وكافة الخيارات التابعة لها؟',
      confirmText: 'نعم، حذف المجموعة',
      cancelText: 'إلغاء',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await optionsService.deleteOptionGroup(id);
      setGroups((prev) => prev.filter((g) => g.id !== id));
      notify.success('تم حذف المجموعة بنجاح');
    } catch (err) {
      console.error('Error deleting group:', err);
      notify.error('تعذر حذف المجموعة: ' + (err.message || ''));
    }
  };

  const handleOpenValueModal = (groupId) => {
    setTargetGroupId(groupId);
    setValueFormData({
      name: '',
      additional_price: 0,
      is_available: true,
    });
    setIsValueModalOpen(true);
  };

  const handleSaveValue = async (e) => {
    e.preventDefault();
    if (!valueFormData.name.trim() || !targetGroupId) return;

    try {
      setSaving(true);
      await optionsService.createOptionValue({
        group_id: targetGroupId,
        name: valueFormData.name.trim(),
        additional_price: Number(valueFormData.additional_price) || 0,
        is_available: valueFormData.is_available,
      });
      await loadData();
      setIsValueModalOpen(false);
      notify.success('تمت إضافة الخيار بنجاح');
    } catch (err) {
      console.error('Error saving option value:', err);
      notify.error('تعذر إضافة الخيار: ' + (err.message || ''));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteValue = async (valueId) => {
    const confirmed = await confirm({
      title: 'حذف الخيار',
      message: 'هل تريد حذف هذا الخيار من المجموعة؟',
      confirmText: 'نعم، حذف الخيار',
      cancelText: 'إلغاء',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await optionsService.deleteOptionValue(valueId);
      await loadData();
      notify.success('تم حذف الخيار بنجاح');
    } catch (err) {
      console.error('Error deleting option value:', err);
      notify.error('تعذر حذف الخيار: ' + (err.message || ''));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up font-cairo">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white">مجموعات الإضافات والخيارات</h2>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            إدارة مجموعات التخصيص (مثل الصوصات، الأحجام، والجبن) المحفوظة في قاعدة البيانات.
          </p>
        </div>

        <div className="flex items-center space-x-2 space-x-reverse self-start sm:self-auto">
          <button
            onClick={loadData}
            disabled={loading}
            className="p-2.5 rounded-xl border border-white/10 bg-[#1a1d24] text-gray-400 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-50"
            title="تحديث البيانات"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-primary-500' : ''}`} />
          </button>
          <button
            onClick={() => handleOpenModal()}
            className="bg-primary-500 hover:bg-primary-600 text-white font-black text-xs py-2.5 px-4 rounded-xl flex items-center space-x-2 space-x-reverse shadow-lg shadow-primary-500/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة مجموعة جديدة</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-gray-400 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold">جاري تحميل مجموعات الإضافات...</span>
        </div>
      ) : groups.length === 0 ? (
        <div className="bg-[#14161b] rounded-3xl border border-white/5 p-12 text-center space-y-3">
          <div className="w-14 h-14 bg-[#1a1d24] rounded-2xl flex items-center justify-center mx-auto text-gray-500 border border-white/5">
            <Layers className="w-7 h-7 text-primary-500" />
          </div>
          <h4 className="text-sm font-black text-white">لا توجد مجموعات إضافات مسجلة حالياً</h4>
          <p className="text-xs text-gray-400">انقر على "إضافة مجموعة جديدة" لإضافة أول مجموعة خيارات لوجباتك.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {groups.map((group) => (
            <div
              key={group.id}
              className="bg-[#14161b] hover:bg-[#181b22] rounded-3xl border border-white/5 hover:border-primary-500/30 p-6 shadow-xl space-y-4 transition-all"
            >
              <div className="flex items-start justify-between pb-3 border-b border-white/5">
                <div>
                  <h4 className="font-black text-white text-base">{group.name}</h4>
                  <div className="flex items-center space-x-2 space-x-reverse text-xs text-gray-400 mt-1">
                    <span>
                      {group.selection_type === 'single'
                        ? 'خيار واحد (Radio)'
                        : 'متعدد (Checkboxes)'}
                    </span>
                    <span>•</span>
                    <span className={group.is_required ? 'text-amber-400 font-bold' : 'text-gray-400'}>
                      {group.is_required ? 'إجباري' : 'اختياري'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-1 space-x-reverse">
                  <button
                    onClick={() => handleOpenModal(group)}
                    className="p-1.5 text-gray-400 hover:text-primary-500 rounded-lg hover:bg-primary-500/10 transition-colors"
                    title="تعديل المجموعة"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteGroup(group.id)}
                    className="p-1.5 text-gray-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                    title="حذف المجموعة"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Values list */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-400">
                    الخيارات والأسعار ({group.option_values?.length || 0}):
                  </span>
                  <button
                    onClick={() => handleOpenValueModal(group.id)}
                    className="text-[11px] font-black text-primary-500 hover:text-primary-400 flex items-center space-x-1 space-x-reverse"
                  >
                    <Plus className="w-3 h-3" />
                    <span>إضافة خيار</span>
                  </button>
                </div>

                {(!group.option_values || group.option_values.length === 0) ? (
                  <p className="text-xs text-gray-500 py-2">لا توجد خيارات مضافة بعد لهذه المجموعة.</p>
                ) : (
                  <div className="space-y-1.5">
                    {group.option_values.map((val) => (
                      <div
                        key={val.id}
                        className="flex items-center justify-between p-2.5 bg-[#1a1d24] rounded-xl text-xs border border-white/5"
                      >
                        <span className="font-bold text-white">{val.name}</span>
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <span className="font-black text-primary-500">
                            {Number(val.additional_price) > 0
                              ? `+${val.additional_price} ريال`
                              : 'مجاناً'}
                          </span>
                          <button
                            onClick={() => handleDeleteValue(val.id)}
                            className="text-gray-500 hover:text-rose-400 p-1"
                            title="حذف هذا الخيار"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Group Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => !saving && setIsModalOpen(false)}
        title={editingGroup ? 'تعديل مجموعة الإضافات' : 'إضافة مجموعة جديدة'}
      >
        <form onSubmit={handleSaveGroup} className="space-y-4 text-right">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-300 block">اسم المجموعة *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="مثلاً: صوصات إضافية، إضافات الجبن..."
              className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-300 block">طريقة الاختيار</label>
              <select
                value={formData.selection_type}
                onChange={(e) => setFormData({ ...formData, selection_type: e.target.value })}
                className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500"
              >
                <option value="single" className="bg-[#1a1d24] text-white">خيار واحد فقط (Single)</option>
                <option value="multiple" className="bg-[#1a1d24] text-white">خيارات متعددة (Multiple)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-300 block">أقصى حد للاختيارات</label>
              <input
                type="number"
                min="1"
                value={formData.max_selections}
                onChange={(e) => setFormData({ ...formData, max_selections: parseInt(e.target.value, 10) || 1 })}
                className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-center space-x-2 space-x-reverse text-xs font-bold text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_required}
                onChange={(e) => setFormData({ ...formData, is_required: e.target.checked })}
                className="rounded text-primary-500 focus:ring-primary-400"
              />
              <span>إلزام العميل بالاختيار قبل الإضافة للسلة</span>
            </label>
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end space-x-2 space-x-reverse">
            <button
              type="button"
              disabled={saving}
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:bg-white/5 disabled:opacity-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl text-xs font-black bg-primary-500 hover:bg-primary-600 text-white shadow-md shadow-primary-500/25 disabled:opacity-50"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ المجموعة'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Value Modal */}
      <Modal
        isOpen={isValueModalOpen}
        onClose={() => !saving && setIsValueModalOpen(false)}
        title="إضافة خيار أو صوص جديد"
      >
        <form onSubmit={handleSaveValue} className="space-y-4 text-right">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-300 block">اسم الخيار أو الصوص *</label>
            <input
              type="text"
              required
              value={valueFormData.name}
              onChange={(e) => setValueFormData({ ...valueFormData, name: e.target.value })}
              placeholder="مثلاً: صوص حار، شريحة جبن..."
              className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-300 block">السعر الإضافي (ريال)</label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={valueFormData.additional_price}
              onChange={(e) => setValueFormData({ ...valueFormData, additional_price: parseFloat(e.target.value) || 0 })}
              placeholder="0"
              className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500 text-left"
              dir="ltr"
            />
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end space-x-2 space-x-reverse">
            <button
              type="button"
              disabled={saving}
              onClick={() => setIsValueModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:bg-white/5 disabled:opacity-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl text-xs font-black bg-primary-500 hover:bg-primary-600 text-white shadow-md shadow-primary-500/25 disabled:opacity-50"
            >
              {saving ? 'جاري الإضافة...' : 'إضافة الخيار'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
