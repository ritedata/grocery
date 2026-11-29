import React, { useEffect } from 'react';
import { Trash2, AlertTriangle, X } from 'lucide-react';
import { Department, GroceryItem } from '../types';
import { DEPARTMENTS } from '../data/departments';
import { DepartmentIcon } from './DepartmentIcon';

interface ConfirmDeleteModalProps {
  item: GroceryItem | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (item: GroceryItem) => void;
  departments?: Department[];
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  item,
  isOpen,
  onClose,
  onConfirm,
  departments,
}) => {
  // Handle ESC key to dismiss modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !item) return null;

  const customDept = departments?.find((d) => d.id === item.departmentId);
  const fallbackDept = DEPARTMENTS[item.departmentId] || DEPARTMENTS.other;
  const department = customDept || fallbackDept;

  return (
    <div
      id="confirm-delete-modal-backdrop"
      className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="confirm-delete-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Header with Danger Accent */}
        <div className="p-5 pb-4 flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <Trash2 className="w-6 h-6" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3
                id="delete-modal-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                Delete Item?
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
              Are you sure you want to delete <strong className="text-slate-900 dark:text-white font-semibold">"{item.name}"</strong> from your shopping list?
            </p>
          </div>
        </div>

        {/* Item Preview Card */}
        <div className="mx-5 mb-5 p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white block break-words">
                {item.name}
              </span>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                {department && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold text-[11px] border ${department.bgColor} ${department.color} ${department.borderColor}`}
                  >
                    <DepartmentIcon
                      iconName={department.icon}
                      id={department.id}
                      className="w-3 h-3"
                    />
                    <span>{department.name}</span>
                  </span>
                )}
                {item.aisle && (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                    Store Location: {item.aisle}
                  </span>
                )}
              </div>
            </div>

            <div className="shrink-0 text-right">
              <span className="px-2.5 py-1 bg-white dark:bg-slate-800 rounded-xl font-bold text-xs sm:text-sm text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {item.quantity} {item.unit}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
          <button
            type="button"
            id="cancel-delete-item-btn"
            onClick={onClose}
            className="px-4 py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            id="confirm-delete-item-btn"
            onClick={() => onConfirm(item)}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Item</span>
          </button>
        </div>
      </div>
    </div>
  );
};
