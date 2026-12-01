import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Shield, Trash2, KeyRound, RefreshCw } from 'lucide-react';
import Modal from '../../components/common/Modal';
import { staffService } from '../../services/staff.service';
import { useNotification } from '../../contexts/NotificationContext';

export default function StaffPage() {
  const { notify, confirm } = useNotification();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    role: 'cashier',
    password: '',
  });

  // Password reset modal state
  const [passwordModalMember, setPasswordModalMember] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const loadStaff = async () => {
    try {
      setLoading(true);
      const data = await staffService.getAllStaff();
      setStaff(data);
    } catch (err) {
      console.error('Failed to load staff:', err);
      notify.error('تعذر تحميل قائمة الموظفين من قاعدة البيانات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.full_name.trim() || !formData.email.trim()) return;
    if ((formData.password || '').length < 6) {
      notify.warning('كلمة المرور يجب أن تتكون من 6 أحرف أو أرقام على الأقل');
      return;
    }

    try {
      setSaving(true);
      await staffService.createStaff(formData);
      await loadStaff();
      setIsModalOpen(false);
      setFormData({ full_name: '', email: '', role: 'cashier', password: '' });
      notify.success('تم إنشاء وتفعيل حساب الموظف بنجاح — يمكنه تسجيل الدخول الآن');
    } catch (err) {
      console.error('Error creating staff:', err);
      notify.error('حدث خطأ أثناء إضافة الموظف: ' + (err.message || ''));
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!passwordModalMember) return;
    if (newPassword.length < 6) {
      notify.warning('كلمة المرور يجب أن تتكون من 6 أحرف أو أرقام على الأقل');
      return;
    }

    try {
      setSaving(true);
      await staffService.resetPassword(passwordModalMember.id, newPassword);
      notify.success(`تم تحديث وتفعيل كلمة المرور لحساب ${passwordModalMember.full_name}`);
      setPasswordModalMember(null);
      setNewPassword('');
    } catch (err) {
      console.error('Error resetting password:', err);
      notify.error('تعذر تحديث كلمة المرور: ' + (err.message || ''));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (member) => {
    try {
      const nextStatus = !member.is_active;
      await staffService.updateStaff(member.id, { is_active: nextStatus });
      setStaff((prev) =>
        prev.map((s) => (s.id === member.id ? { ...s, is_active: nextStatus } : s))
      );
      notify.success(`تم ${nextStatus ? 'تفعيل' : 'تعطيل'} حساب ${member.full_name}`);
    } catch (err) {
      console.error('Error toggling staff status:', err);
      notify.error('تعذر تحديث حالة الحساب: ' + (err.message || ''));
    }
  };

  const handleDelete = async (id) => {
    const confirmed = await confirm({
      title: 'حذف الموظف',
      message: 'هل أنت متأكد من حذف هذا الموظف؟ لا يمكن التراجع عن هذا الإجراء.',
      confirmText: 'نعم، حذف الموظف',
      cancelText: 'إلغاء',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await staffService.deleteStaff(id);
      setStaff((prev) => prev.filter((s) => s.id !== id));
      notify.success('تم حذف الموظف بنجاح');
    } catch (err) {
      console.error('Error deleting staff:', err);
      notify.error('تعذر حذف الموظف: ' + (err.message || ''));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up font-cairo">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white">إدارة حسابات الموظفين والصلاحيات</h2>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            إضافة وإدارة حسابات طاقم العمل وتحديد الأدوار (مدير Admin أو كاشير Cashier).
          </p>
        </div>

        <div className="flex items-center space-x-2 space-x-reverse self-start sm:self-auto">
          <button
            onClick={loadStaff}
            disabled={loading}
            className="p-2.5 rounded-xl border border-white/10 bg-[#1a1d24] text-gray-400 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-50"
            title="تحديث البيانات"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-primary-500' : ''}`} />
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-primary-500 hover:bg-primary-600 text-white font-black text-xs py-2.5 px-4 rounded-xl flex items-center space-x-2 space-x-reverse shadow-lg shadow-primary-500/20 active:scale-95 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>إضافة موظف جديد</span>
          </button>
        </div>
      </div>

      <div className="bg-[#14161b] rounded-3xl border border-white/5 shadow-xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-gray-400 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-bold">جاري تحميل بيانات الموظفين من قاعدة البيانات...</span>
          </div>
        ) : staff.length === 0 ? (
          <div className="py-16 text-center text-gray-400 flex flex-col items-center justify-center space-y-3">
            <Users className="w-12 h-12 text-gray-600 stroke-1" />
            <p className="text-sm font-bold text-gray-300">لا يوجد موظفين مسجلين حالياً</p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="text-xs text-primary-500 hover:text-primary-400 font-black underline underline-offset-4"
            >
              انقر هنا لإضافة أول موظف
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#181a20] border-b border-white/5 text-gray-400 uppercase font-black">
                <tr>
                  <th className="py-4 px-4">اسم الموظف</th>
                  <th className="py-4 px-4">البريد الإلكتروني</th>
                  <th className="py-4 px-4">الدور الوظيفي</th>
                  <th className="py-4 px-4">حالة الحساب</th>
                  <th className="py-4 px-4 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-medium text-white">
                {staff.map((member) => (
                  <tr key={member.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white flex items-center space-x-2 space-x-reverse">
                      <div className="w-8 h-8 rounded-full bg-[#1e222b] text-primary-400 border border-white/10 flex items-center justify-center font-bold">
                        {member.full_name ? member.full_name[0] : 'م'}
                      </div>
                      <span>{member.full_name}</span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-400 font-mono">{member.email || '—'}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center space-x-1 space-x-reverse px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          member.role === 'admin'
                            ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                            : 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                        }`}
                      >
                        <Shield className="w-3 h-3" />
                        <span>{member.role === 'admin' ? 'مدير عام (Admin)' : 'كاشير (Cashier)'}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleActive(member)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                          member.is_active
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25'
                            : 'bg-rose-500/15 text-rose-400 border-rose-500/30 hover:bg-rose-500/25'
                        }`}
                        title="انقر لتغيير الحالة"
                      >
                        {member.is_active ? 'نشط' : 'معطل'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center space-x-1 space-x-reverse">
                        <button
                          onClick={() => {
                            setPasswordModalMember(member);
                            setNewPassword('');
                          }}
                          className="p-1.5 text-gray-400 hover:text-primary-400 hover:bg-primary-500/10 rounded-lg transition-colors"
                          title="تعيين / تغيير كلمة المرور"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(member.id)}
                          className="p-1.5 text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                          title="حذف الحساب"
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
        )}
      </div>

      {/* Add Staff Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => !saving && setIsModalOpen(false)}
        title="إضافة موظف جديد للنظام"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-right">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-300 block">الاسم الكامل *</label>
            <input
              type="text"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              placeholder="مثلاً: محمد عبد الله"
              className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-300 block">البريد الإلكتروني *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="staff@restaurant.com"
              className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500 text-left"
              dir="ltr"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-300 block">الدور والصلاحية</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500"
              >
                <option value="cashier" className="bg-[#1a1d24] text-white">كاشير (استقبال الطلبات والدفع)</option>
                <option value="admin" className="bg-[#1a1d24] text-white">مدير (صلاحيات كاملة للمنيو والموظفين)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-300 block">كلمة المرور (6 أحرف على الأقل) *</label>
              <input
                type="password"
                required
                minLength={6}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500"
              />
            </div>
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
              className="px-5 py-2 rounded-xl text-xs font-black bg-primary-500 hover:bg-primary-600 text-white shadow-md shadow-primary-500/25 disabled:opacity-50 flex items-center space-x-2 space-x-reverse"
            >
              {saving ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>جاري الإضافة...</span>
                </>
              ) : (
                <span>إضافة الحساب</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Reset / Set Password Modal */}
      <Modal
        isOpen={!!passwordModalMember}
        onClose={() => !saving && setPasswordModalMember(null)}
        title={`تعيين كلمة المرور (${passwordModalMember?.full_name || ''})`}
      >
        <form onSubmit={handleResetPassword} className="space-y-4 text-right">
          <p className="text-xs text-gray-400">
            أدخل كلمة مرور جديدة للحساب <span className="font-mono text-white">{passwordModalMember?.email}</span> لتفعيل وتسريع الدخول مباشرة.
          </p>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-300 block">كلمة المرور الجديدة (6 أحرف على الأقل) *</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full text-xs rounded-xl border border-white/10 bg-[#1a1d24] text-white px-3 py-2.5 outline-none focus:border-primary-500 text-left"
              dir="ltr"
            />
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end space-x-2 space-x-reverse">
            <button
              type="button"
              disabled={saving}
              onClick={() => setPasswordModalMember(null)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:bg-white/5 disabled:opacity-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl text-xs font-black bg-primary-500 hover:bg-primary-600 text-white shadow-md shadow-primary-500/25 disabled:opacity-50 flex items-center space-x-2 space-x-reverse"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ وتفعيل الحساب'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
