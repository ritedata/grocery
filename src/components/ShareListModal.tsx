import React, { useState } from 'react';
import { X, Copy, Check, Share2, QrCode } from 'lucide-react';
import { Department, GroceryItem } from '../types';

interface ShareListModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: GroceryItem[];
  departments?: Department[];
  onOpenSyncBackup?: () => void;
}

export const ShareListModal: React.FC<ShareListModalProps> = ({
  isOpen,
  onClose,
  items,
  departments = [],
  onOpenSyncBackup,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const deptMap: Record<string, Department> = {};
  departments.forEach((d) => {
    deptMap[d.id] = d;
  });

  // Generate formatted text
  const generateFormattedText = () => {
    const activeItems = items.filter((i) => !i.completed);
    const completedItems = items.filter((i) => i.completed);

    let text = `🛒 GROCERY LIST (${items.length} items)\n\n`;

    // Group active items by department
    const grouped: Record<string, GroceryItem[]> = {};
    activeItems.forEach((item) => {
      if (!grouped[item.departmentId]) grouped[item.departmentId] = [];
      grouped[item.departmentId].push(item);
    });

    const sortedDepts = Object.keys(grouped).sort((a, b) => {
      const nameA = deptMap[a]?.name ?? a;
      const nameB = deptMap[b]?.name ?? b;
      return nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
    });

    if (activeItems.length === 0) {
      text += `All items completed! 🎉\n\n`;
    } else {
      sortedDepts.forEach((deptId) => {
        const dept = deptMap[deptId] || {
          id: deptId,
          name: deptId.charAt(0).toUpperCase() + deptId.slice(1),
          sortOrder: 99,
          icon: 'Tag',
          color: '',
          bgColor: '',
          borderColor: '',
        };
        text += `📌 ${dept.name}:\n`;
        grouped[deptId].forEach((item) => {
          const priorityMark = item.priority ? '⭐ ' : '';
          const aisleText = item.aisle ? ` [📍 ${item.aisle}]` : '';
          const noteText = item.note ? ` (${item.note})` : '';
          text += `  • [ ] ${priorityMark}${item.name} - ${item.quantity} ${item.unit}${aisleText}${noteText}\n`;
        });
        text += `\n`;
      });
    }

    if (completedItems.length > 0) {
      text += `\n✅ Completed (${completedItems.length}):\n`;
      completedItems.forEach((item) => {
        text += `  • [x] ${item.name} (${item.quantity} ${item.unit})\n`;
      });
    }

    return text.trim();
  };

  const formattedText = generateFormattedText();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Grocery List',
          text: formattedText,
        });
      } catch (e) {
        // user canceled or error
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Share Grocery List
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Preview */}
        <div className="p-4 sm:p-5 space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Copy or send this formatted list to your partner, roommate, or messaging app:
          </p>

          <textarea
            readOnly
            value={formattedText}
            rows={10}
            className="w-full p-3.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-hidden resize-none"
          />

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Text'}</span>
            </button>

            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <button
                onClick={handleNativeShare}
                className="px-4 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-bold text-xs sm:text-sm rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            )}
          </div>

          {onOpenSyncBackup && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSyncBackup();
                }}
                className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <QrCode className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Need to transfer to another device? Open Multi-Device Sync & Backup</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
