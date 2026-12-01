import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, Trash2, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { uploadImageToSupabase, convertToWebP } from '../../utils/imageUpload';

export default function ImageUploader({
  value,
  onChange,
  folder = 'products',
  label = 'صورة الصنف',
  required = false,
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileProcess = async (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('يرجى اختيار ملف صورة صالح (PNG, JPG, WEBP)');
      return;
    }

    // Max 15MB input limit before conversion
    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('حجم الصورة كبير جداً، يرجى اختيار صورة أقل من 15MB');
      return;
    }

    try {
      setIsUploading(true);
      setErrorMessage('');

      // Converts client-side to WebP and uploads to Supabase Storage
      const publicUrl = await uploadImageToSupabase(file, folder);
      onChange(publicUrl);
    } catch (err) {
      console.error('Image upload failed:', err);
      // Fallback: If network/Supabase storage fails, create local base64 WebP as preview
      try {
        const webpBlob = await convertToWebP(file);
        const reader = new FileReader();
        reader.onloadend = () => {
          onChange(reader.result);
          setErrorMessage('تم حفظ الصورة بصيغة WebP محلياً (تعذر الرفع للسحابة)');
        };
        reader.readAsDataURL(webpBlob);
      } catch (fallbackErr) {
        setErrorMessage(err.message || 'حدث خطأ أثناء معالجة ورفع الصورة');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFileProcess(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileProcess(file);
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    onChange('');
    setErrorMessage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-1.5 font-cairo">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-gray-300 block">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
        <span className="text-[10px] text-primary-400 font-bold bg-primary-500/10 px-2 py-0.5 rounded-full border border-primary-500/20">
          تحويل تلقائي إلى WebP
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
      />

      {value ? (
        /* Image Preview State */
        <div className="relative group bg-[#16181f] border border-white/10 rounded-2xl overflow-hidden p-3 flex items-center space-x-4 space-x-reverse shadow-md">
          <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-black/40 border border-white/10 shrink-0">
            <img
              src={value}
              alt="Uploaded Preview"
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-1 right-1 bg-black/80 backdrop-blur-sm text-[9px] font-black text-emerald-400 px-1.5 py-0.5 rounded">
              .WEBP
            </span>
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center space-x-1.5 space-x-reverse text-xs font-bold text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>تم تحويل ورفع الصورة بنجاح</span>
            </div>
            <p className="text-[10px] text-gray-400 truncate max-w-xs" dir="ltr">
              {value}
            </p>
            <div className="flex items-center space-x-2 space-x-reverse pt-1">
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center space-x-1 space-x-reverse text-[11px] font-bold text-primary-400 hover:text-primary-300 bg-primary-500/10 hover:bg-primary-500/20 px-2.5 py-1 rounded-lg transition-colors"
              >
                <RefreshCw className={`w-3 h-3 ${isUploading ? 'animate-spin' : ''}`} />
                <span>استبدال الصورة</span>
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center space-x-1 space-x-reverse text-[11px] font-bold text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 px-2.5 py-1 rounded-lg transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                <span>إزالة</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty / Upload Dropzone State */
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
            isDragOver
              ? 'border-primary-500 bg-primary-500/10'
              : 'border-white/10 hover:border-primary-500/50 bg-[#16181f]/80 hover:bg-[#1a1d24]'
          } ${isUploading ? 'opacity-70 pointer-events-none' : ''}`}
        >
          {isUploading ? (
            <div className="flex flex-col items-center justify-center space-y-2 py-2">
              <RefreshCw className="w-7 h-7 text-primary-500 animate-spin" />
              <div className="text-xs font-bold text-white">جاري تحويل الصورة إلى WebP والرفع...</div>
              <p className="text-[10px] text-gray-400">نعمل على ضغط الصورة لتحسين سرعة التصفح</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-2 py-1">
              <div className="w-12 h-12 rounded-2xl bg-primary-500/10 text-primary-500 flex items-center justify-center border border-primary-500/20 shadow-sm">
                <UploadCloud className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-white">
                  اضغط لاختيار صورة، أو اسحب الملف وأفلته هنا
                </p>
                <p className="text-[10px] text-gray-400">
                  ندعم جميع الصيغ (PNG, JPG, WEBP) ويتم تحويلها تلقائياً إلى <span className="text-primary-400 font-bold">WebP</span> فائقة السرعة
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center space-x-1.5 space-x-reverse text-[11px] text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl p-2 font-bold">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
