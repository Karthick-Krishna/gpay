import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto flex items-center justify-between gap-2.5 rounded-2xl bg-[#1F1F1F] dark:bg-[#E3E3E3] text-white dark:text-[#1F1F1F] px-4 py-3 shadow-lg text-sm font-medium"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {t.tone === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-[#6DD58C] dark:text-[#146C2E] shrink-0" />
              ) : t.tone === 'error' ? (
                <AlertCircle className="h-4 w-4 text-[#F2B8B5] dark:text-[#B3261E] shrink-0" />
              ) : (
                <Info className="h-4 w-4 text-[#A8C7FA] dark:text-[#0B57D0] shrink-0" />
              )}
              <span className="truncate">{t.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="opacity-70 hover:opacity-100 p-0.5"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
