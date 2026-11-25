import React, { useState } from 'react';
import { Users, UserPlus, Shield, Trash2, CheckCircle2 } from 'lucide-react';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';

const INITIAL_STAFF = [
  { id: 'st-1', full_name: 'أحمد المنصور', role: 'admin', email: 'admin@restaurant.com', is_active: true },
  { id: 'st-2', full_name: 'سالم الكعبي', role: 'cashier', email: 'cashier1@restaurant.com', is_active: true },
  { id: 'st-3', full_name: 'فهد العتيبي', role: 'cashier', email: 'cashier2@restaurant.com', is_active: true },
];

export default function StaffPage() {
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    role: 'cashier',
    password: '',
  });

  const handleCreate = (e) => {
    e.preventDefault();
    setStaff((prev) => [
      ...prev,
      {
        id: 'st-' + Date.now(),
        full_name: formData.full_name,
        email: formData.email,
        role: formData.role,
        is_active: true,
      },
    ]);
    setIsModalOpen(false);
    setFormData({ full_name: '', email: '', role: 'cashier', password: '' });
  };

  const handleToggleActive = (id) => {
    setStaff((prev) =>
      prev.map((s) => (s.id === id ? { ...s, is_active: !s.is_active } : s))
    );
  };

  const handleDelete = (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الموظف؟')) return;
    setStaff((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900">إدارة حسابات الموظفين والصلاحيات</h2>
          <p className="text-xs text-gray-500 mt-1">
            إضافة وإدارة حسابات طاقم العمل وتحديد الأدوار (مدير Admin أو كاشير Cashier).
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-2 space-x-reverse font-bold shadow-md shadow-primary-500/20"
        >
          <UserPlus className="w-4 h-4" />
          <span>إضافة موظف جديد</span>
        </Button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase font-bold">
              <tr>
                <th className="py-3.5 px-4">اسم الموظف</th>
                <th className="py-3.5 px-4">البريد الإلكتروني</th>
                <th className="py-3.5 px-4">الدور الوظيفي</th>
                <th className="py-3.5 px-4">حالة الحساب</th>
                <th className="py-3.5 px-4 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {staff.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-gray-900 flex items-center space-x-2 space-x-reverse">
                    <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                      {member.full_name[0]}
                    </div>
                    <span>{member.full_name}</span>
                  </td>
                  <td className="py-3.5 px-4 text-gray-500">{member.email}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center space-x-1 space-x-reverse px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        member.role === 'admin'
                          ? 'bg-purple-50 text-purple-700 border border-purple-100'
                          : 'bg-blue-50 text-blue-700 border border-blue-100'
                      }`}
                    >
                      <Shield className="w-3 h-3" />
                      <span>{member.role === 'admin' ? 'مدير عام (Admin)' : 'كاشير (Cashier)'}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => handleToggleActive(member.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        member.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {member.is_active ? 'نشط' : 'معطل'}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      onClick={() => handleDelete(member.id)}
                      className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                      title="حذف الحساب"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Staff Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="إضافة موظف جديد للنظام"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-right">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 block">الاسم الكامل *</label>
            <input
              type="text"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              placeholder="مثلاً: محمد عبد الله"
              className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 block">البريد الإلكتروني *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="staff@restaurant.com"
              className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">الدور والصلاحية</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500 bg-white"
              >
                <option value="cashier">كاشير (استقبال الطلبات والدفع)</option>
                <option value="admin">مدير (صلاحيات كاملة للمنيو والإعدادات)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">كلمة المرور المؤقتة</label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end space-x-2 space-x-reverse">
            <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
              إلغاء
            </Button>
            <Button variant="primary" size="sm" type="submit">
              إضافة الحساب
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
