import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
  Trash2,
} from 'lucide-react';

const NotificationContext = createContext();

const TOAST_STYLES = {
  success: {
    border: 'border-emerald-500/30',
    iconBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    Icon: CheckCircle2,
    defaultTitle: 'تمت العملية بنجاح',
  },
  error: {
    border: 'border-rose-500/30',
    iconBg: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    Icon: AlertCircle,
    defaultTitle: 'حدث خطأ',
  },
  warning: {
    border: 'border-amber-500/30',
    iconBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    Icon: AlertTriangle,
    defaultTitle: 'تنبيه',
  },
  info: {
    border: 'border-primary-500/30',
    iconBg: 'bg-primary-500/15 text-primary-400 border-primary-500/30',
    Icon: Info,
    defaultTitle: 'إشعار',
  },
};

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const confirmResolveRef = useRef(null);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type, message, title = '', duration = 4000) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, type, message, title }]);
      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
      return id;
    },
    [removeToast]
  );

  const notify = {
    success: (message, title, duration) => addToast('success', message, title, duration),
    error: (message, title, duration) => addToast('error', message, title, duration),
    warning: (message, title, duration) => addToast('warning', message, title, duration),
    info: (message, title, duration) => addToast('info', message, title, duration),
  };

  const confirm = useCallback((options) => {
    const config =
      typeof options === 'string'
        ? { message: options }
        : options || {};

    return new Promise((resolve) => {
      confirmResolveRef.current = resolve;
      setConfirmState({
        title: config.title || 'تأكيد الإجراء',
        message: config.message || 'هل أنت متأكد من المتابعة؟',
        confirmText: config.confirmText || 'نعم، تأكيد',
        cancelText: config.cancelText || 'إلغاء',
        variant: config.variant || 'danger',
      });
    });
  }, []);

  const handleConfirmResponse = useCallback((result) => {
    if (confirmResolveRef.current) {
      confirmResolveRef.current(result);
      confirmResolveRef.current = null;
    }
    setConfirmState(null);
  }, []);

  // Support ESC key for confirm dialog
  useEffect(() => {
    if (!confirmState) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleConfirmResponse(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmState, handleConfirmResponse]);

  return (
    <NotificationContext.Provider value={{ notify, confirm }}>
      {children}

      {/* Custom Toast Notifications Container */}
      <div
        className="fixed top-5 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 z-[100] flex flex-col gap-2.5 w-[92%] max-w-sm pointer-events-none font-cairo"
        dir="rtl"
      >
        {toasts.map((toast) => {
          const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
          const IconComponent = style.Icon;
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto bg-[#14161b]/95 backdrop-blur-xl border ${style.border} rounded-2xl p-3.5 shadow-2xl flex items-start space-x-3 space-x-reverse animate-fade-in-up`}
            >
              <div
                className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${style.iconBg}`}
              >
                <IconComponent className="w-5 h-5" />
              </div>

              <div className="flex-1 min-w-0 pt-0.5 text-right">
                <h4 className="text-xs font-black text-white">
                  {toast.title || style.defaultTitle}
                </h4>
                <p className="text-xs font-medium text-gray-300 mt-0.5 leading-relaxed">
                  {toast.message}
                </p>
              </div>

              <button
                onClick={() => removeToast(toast.id)}
                className="p-1 text-gray-500 hover:text-white rounded-lg hover:bg-white/5 transition-colors shrink-0"
                title="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Custom Confirmation Modal Dialog */}
      {confirmState && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in font-cairo"
          dir="rtl"
          onClick={() => handleConfirmResponse(false)}
        >
          <div
            className="bg-[#14161b] border border-white/10 rounded-3xl max-w-sm w-full p-6 shadow-2xl text-center space-y-5 animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Icon */}
            <div className="flex justify-center">
              <div
                className={`w-14 h-14 rounded-2xl border flex items-center justify-center shadow-lg ${
                  confirmState.variant === 'danger'
                    ? 'bg-rose-500/15 border-rose-500/30 text-rose-400 shadow-rose-500/10'
                    : confirmState.variant === 'warning'
                    ? 'bg-amber-500/15 border-amber-500/30 text-amber-400 shadow-amber-500/10'
                    : 'bg-primary-500/15 border-primary-500/30 text-primary-400 shadow-primary-500/10'
                }`}
              >
                {confirmState.variant === 'danger' ? (
                  <Trash2 className="w-7 h-7" />
                ) : (
                  <AlertTriangle className="w-7 h-7" />
                )}
              </div>
            </div>

            {/* Text */}
            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-white">{confirmState.title}</h3>
              <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
                {confirmState.message}
              </p>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleConfirmResponse(true)}
                className={`py-2.5 px-4 rounded-xl text-xs font-black text-white shadow-lg transition-all active:scale-95 ${
                  confirmState.variant === 'danger'
                    ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/25'
                    : 'bg-primary-500 hover:bg-primary-600 shadow-primary-500/25'
                }`}
              >
                {confirmState.confirmText}
              </button>

              <button
                type="button"
                onClick={() => handleConfirmResponse(false)}
                className="py-2.5 px-4 rounded-xl text-xs font-bold text-gray-300 bg-[#1e222b] hover:bg-[#272c38] border border-white/5 transition-all active:scale-95"
              >
                {confirmState.cancelText}
              </button>
            </div>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}
