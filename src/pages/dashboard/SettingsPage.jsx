import React, { useState } from 'react';
import { Store, Palette, Phone, MapPin, DollarSign, Check } from 'lucide-react';
import Button from '../../components/common/Button';

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    name: 'برجر أند مور | Burger & More',
    description: 'أفضل أنواع البرجر المشوي على اللهب والمقبلات اللذيذة بأجود المكونات الطازجة يومياً',
    phone: '+966 50 123 4567',
    address: 'الرياض - طريق الملك فهد - حي العليا',
    currency: 'ر.س',
    primary_color: '#f97316',
    secondary_color: '#1e293b',
    font_family: 'Cairo',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-black text-gray-900">إعدادات المطعم والهوية البصرية</h2>
        <p className="text-xs text-gray-500 mt-1">
          تخصيص بيانات المطعم، ألوان الهوية، العملة، ومعلومات التواصل التي تظهر للعميل.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs space-y-6">
        {saved && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center space-x-2 space-x-reverse text-emerald-800 text-xs font-bold">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>تم حفظ الإعدادات بنجاح!</span>
          </div>
        )}

        {/* Basic Info */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-gray-900 flex items-center space-x-2 space-x-reverse">
            <Store className="w-4 h-4 text-primary-500" />
            <span>البيانات الأساسية</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">اسم المطعم</label>
              <input
                type="text"
                value={settings.name}
                onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2.5 outline-none focus:border-primary-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">العملة المعروضة</label>
              <input
                type="text"
                value={settings.currency}
                onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                placeholder="ر.س"
                className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2.5 outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 block">وصف المطعم الترحيبي</label>
            <textarea
              rows={2}
              value={settings.description}
              onChange={(e) => setSettings({ ...settings, description: e.target.value })}
              className="w-full text-xs rounded-xl border border-gray-200 p-2.5 outline-none focus:border-primary-500 resize-none"
            />
          </div>
        </div>

        {/* Contact info */}
        <div className="space-y-4 border-t border-gray-100 pt-5">
          <h3 className="text-sm font-bold text-gray-900 flex items-center space-x-2 space-x-reverse">
            <Phone className="w-4 h-4 text-primary-500" />
            <span>معلومات التواصل والموقع</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">رقم الهاتف / خدمة العملاء</label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2.5 outline-none focus:border-primary-500 text-left"
                dir="ltr"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">العنوان / الفرع</label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2.5 outline-none focus:border-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Brand Theme */}
        <div className="space-y-4 border-t border-gray-100 pt-5">
          <h3 className="text-sm font-bold text-gray-900 flex items-center space-x-2 space-x-reverse">
            <Palette className="w-4 h-4 text-primary-500" />
            <span>الألوان والخط</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">اللون الأساسي (Primary)</label>
              <div className="flex items-center space-x-2 space-x-reverse">
                <input
                  type="color"
                  value={settings.primary_color}
                  onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                  className="w-9 h-9 rounded-xl border border-gray-200 cursor-pointer p-0.5"
                />
                <input
                  type="text"
                  value={settings.primary_color}
                  onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                  className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">اللون الثانوي (Secondary)</label>
              <div className="flex items-center space-x-2 space-x-reverse">
                <input
                  type="color"
                  value={settings.secondary_color}
                  onChange={(e) => setSettings({ ...settings, secondary_color: e.target.value })}
                  className="w-9 h-9 rounded-xl border border-gray-200 cursor-pointer p-0.5"
                />
                <input
                  type="text"
                  value={settings.secondary_color}
                  onChange={(e) => setSettings({ ...settings, secondary_color: e.target.value })}
                  className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2 outline-none"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 block">الخط المستخدم</label>
              <select
                value={settings.font_family}
                onChange={(e) => setSettings({ ...settings, font_family: e.target.value })}
                className="w-full text-xs rounded-xl border border-gray-200 px-3 py-2.5 outline-none bg-white"
              >
                <option value="Cairo">Cairo (القاهرة)</option>
                <option value="Tajawal">Tajawal (تجوال)</option>
                <option value="Almarai">Almarai (المراعي)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 flex justify-end">
          <Button type="submit" variant="primary" size="md" className="font-bold">
            حفظ التغييرات
          </Button>
        </div>
      </form>
    </div>
  );
}
