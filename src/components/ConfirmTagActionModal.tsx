import React, { useEffect } from 'react';
import { CheckCheck, RotateCcw, X, AlertCircle } from 'lucide-react';

interface ConfirmTagActionModalProps {
  isOpen: boolean;
  action: 'tag-all' | 'untag-all' | null;
  itemsCount: number;
  onClose: () => void;
  onConfirm: () => void;
}

export const ConfirmTagActionModal: React.FC<ConfirmTagActionModalProps> = ({
  isOpen,
  action,
  itemsCount,
  onClose,
  onConfirm,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !action) return null;

  const isTagAll = action === 'tag-all';

  return (
    <div
      id="confirm-tag-modal-backdrop"
      className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="confirm-tag-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-tag-title"
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="p-5 pb-4 flex items-start gap-4">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
              isTagAll
                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-900/60 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-900/60 text-amber-600 dark:text-amber-400'
            }`}
          >
            {isTagAll ? (
              <CheckCheck className="w-6 h-6" />
            ) : (
              <RotateCcw className="w-6 h-6" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3
                id="confirm-tag-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                {isTagAll ? 'Tag All Items?' : 'Untag All Items?'}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              {isTagAll
                ? `Are you sure you want to mark all ${itemsCount} items as completed/tagged?`
                : `Are you sure you want to untag all ${itemsCount} items and mark them as needed?`}
            </p>
          </div>
        </div>

        {/* Info Box */}
        <div className="mx-5 mb-5 p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl flex items-center gap-3">
          <AlertCircle className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="text-xs text-slate-600 dark:text-slate-300">
            {isTagAll
              ? `This will select all items on your grocery list.`
              : `This will reset all items on your list back to active/needed.`}
          </span>
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
          <button
            type="button"
            id="cancel-tag-action-btn"
            onClick={onClose}
            className="px-4 py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            id="confirm-tag-action-btn"
            onClick={onConfirm}
            className={`px-4 py-2.5 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer ${
              isTagAll
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-amber-600 hover:bg-amber-700'
            }`}
          >
            {isTagAll ? (
              <>
                <CheckCheck className="w-4 h-4" />
                <span>Tag All</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-4 h-4" />
                <span>Untag All</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
