import React from 'react';
import { useToast } from '../../context/ToastContext';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none px-4">
      {toasts.map((toast) => {
        let Icon = Info;
        let bgStyle = 'bg-surface-elevated border-surface-border text-text-primary';
        let iconStyle = 'text-accent';

        if (toast.type === 'success') {
          Icon = CheckCircle2;
          bgStyle = 'bg-[#0f2417] border-[#1d4d2d] text-[#e3fced]';
          iconStyle = 'text-status-success';
        } else if (toast.type === 'error') {
          Icon = AlertCircle;
          bgStyle = 'bg-[#291114] border-[#591b22] text-[#fce8e9]';
          iconStyle = 'text-status-error';
        } else if (toast.type === 'warning') {
          Icon = AlertTriangle;
          bgStyle = 'bg-[#291e0a] border-[#5c4110] text-[#fef3c7]';
          iconStyle = 'text-status-warning';
        }

        return (
          <div
            key={toast.id}
            role="alert"
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-card border shadow-card transition-all duration-300 animate-slide-in ${bgStyle}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconStyle}`} />
            <div className="flex-1 text-sm leading-relaxed">{toast.message}</div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-text-muted hover:text-text-primary transition-colors p-1"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

