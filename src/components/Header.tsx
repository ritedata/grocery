import React from 'react';
import {
  ShoppingBag,
  Store,
  Share2,
  RotateCcw,
  CheckCircle2,
  CheckCheck,
  MoreVertical,
  Layers,
  Sun,
  Moon,
  ArrowRightLeft,
  QrCode,
  PlusCircle,
} from 'lucide-react';
import { ThemeMode } from '../types';

interface HeaderProps {
  totalCount: number;
  completedCount: number;
  theme: ThemeMode;
  onSetTheme: (theme: ThemeMode) => void;
  onToggleTheme: () => void;
  onOpenStoreMode: () => void;
  onOpenAddItem: () => void;
  onOpenShare: () => void;
  onOpenSyncBackup: () => void;
  onOpenManageDepartments: () => void;
  onTagAll: () => void;
  onUntagAll: () => void;
  onClearCompleted?: () => void;
  onUncheckAll: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  totalCount,
  completedCount,
  theme,
  onSetTheme,
  onToggleTheme,
  onOpenStoreMode,
  onOpenAddItem,
  onOpenShare,
  onOpenSyncBackup,
  onOpenManageDepartments,
  onTagAll,
  onUntagAll,
  onClearCompleted: _onClearCompleted,
  onUncheckAll,
}) => {
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const activeCount = totalCount - completedCount;

  const [menuOpen, setMenuOpen] = React.useState(false);

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-xs">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
        {/* Top Header Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug tracking-tight">
                Grocery List
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {totalCount === 0 ? (
                  'Your list is empty'
                ) : (
                  <>
                    <span className="text-slate-700 dark:text-slate-300 font-semibold">{activeCount}</span> items needed
                    {completedCount > 0 && ` • ${completedCount} completed`}
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenStoreMode}
              disabled={totalCount === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-xs transition-all cursor-pointer"
              title="Shopping Store Mode"
            >
              <Store className="w-4 h-4" />
              <span>Store</span>
            </button>

            {/* Overflow Dropdown (More Options) */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors cursor-pointer flex items-center gap-1 font-semibold text-xs sm:text-sm"
                title="More Options"
              >
                <MoreVertical className="w-4 h-4" />
                <span className="hidden sm:inline">Options</span>
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50 text-sm">
                    {/* Add Item (Relocated into Options) */}
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenAddItem();
                      }}
                      className="w-full text-left px-4 py-2.5 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 flex items-center justify-between font-bold transition-colors cursor-pointer bg-emerald-50/50 dark:bg-emerald-950/20"
                    >
                      <span className="flex items-center gap-2.5">
                        <PlusCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>Add Item</span>
                      </span>
                      <span className="text-[10px] font-extrabold text-white bg-emerald-600 px-1.5 py-0.5 rounded">
                        New
                      </span>
                    </button>

                    <div className="my-1.5 border-t border-slate-100 dark:border-slate-800" />

                    {/* Multi-Device Sync & Backup */}
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenSyncBackup();
                      }}
                      className="w-full text-left px-4 py-2.5 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between font-semibold transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <ArrowRightLeft className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>Synchronize & Backup</span>
                      </span>
                      <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
                        Mobile/PC
                      </span>
                    </button>

                    {/* Manage Departments */}
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenManageDepartments();
                      }}
                      className="w-full text-left px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                    >
                      <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Manage Departments</span>
                    </button>

                    {/* Share Option (Moved under More Options) */}
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenShare();
                      }}
                      disabled={totalCount === 0}
                      className="w-full text-left px-4 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent flex items-center justify-between font-medium transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Share2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>Share & Text List</span>
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">Share</span>
                    </button>

                    <div className="my-1.5 border-t border-slate-100 dark:border-slate-800" />

                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onTagAll();
                      }}
                      disabled={totalCount === 0}
                      className="w-full text-left px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent flex items-center gap-2.5 font-medium transition-colors"
                    >
                      <CheckCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Tag All (Select which items are needed)</span>
                    </button>

                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onUntagAll();
                      }}
                      disabled={totalCount === 0}
                      className="w-full text-left px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent flex items-center gap-2.5 font-medium transition-colors"
                    >
                      <RotateCcw className="w-4 h-4 text-slate-500" />
                      <span>Untag All (Select all items as needed)</span>
                    </button>

                    {/* Theme Mode Selector (Dark Mode & Light Mode) */}
                    <div className="border-t border-slate-100 dark:border-slate-800 mt-1.5 pt-2.5 px-4 pb-1">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          Appearance
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">
                          {theme} Mode
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
                        <button
                          type="button"
                          onClick={() => onSetTheme('dark')}
                          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
                            theme === 'dark'
                              ? 'bg-slate-900 text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <Moon className="w-3.5 h-3.5 text-blue-400" />
                          <span>Dark</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSetTheme('light')}
                          className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
                            theme === 'light'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <Sun className="w-3.5 h-3.5 text-amber-500" />
                          <span>Light</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Progress Bar Row */}
        {totalCount > 0 && (
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Shopping Progress
              </span>
              <span>
                {completedCount} of {totalCount} items collected ({percent}%)
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300 ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

