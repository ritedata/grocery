import React, { useState, useEffect, useRef, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  QrCode,
  Download,
  Upload,
  Copy,
  Check,
  Share2,
  FileJson,
  Smartphone,
  Laptop,
  ArrowRightLeft,
  Sparkles,
  AlertCircle,
  RefreshCw,
  Layers,
  ShoppingBag,
  KeyRound,
  CheckCircle2,
  FileUp,
} from 'lucide-react';
import { AppBackupData, BackupValidationResult, CompletedDisplayMode, Department, GroceryItem, SortMode, ThemeMode } from '../types';
import {
  createBackupData,
  downloadBackupJSON,
  validateBackupData,
  generateSyncUrl,
} from '../utils/backup';

interface SyncBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: GroceryItem[];
  departments: Department[];
  theme: ThemeMode;
  sortMode: SortMode;
  displayMode: CompletedDisplayMode;
  onImportData: (data: AppBackupData, mode: 'merge' | 'replace') => void;
  initialTab?: 'sync' | 'export' | 'import';
  incomingSyncData?: AppBackupData | null;
  onClearIncomingSync?: () => void;
}

export const SyncBackupModal: React.FC<SyncBackupModalProps> = ({
  isOpen,
  onClose,
  items,
  departments,
  theme,
  sortMode,
  displayMode,
  onImportData,
  initialTab = 'sync',
  incomingSyncData = null,
  onClearIncomingSync,
}) => {
  const [activeTab, setActiveTab] = useState<'sync' | 'export' | 'import'>(initialTab);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  
  // Import tab states
  const [pasteText, setPasteText] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [validationResult, setValidationResult] = useState<BackupValidationResult | null>(null);
  const [importSuccessMessage, setImportSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // When initialTab or incomingSyncData changes, set active tab
  useEffect(() => {
    if (incomingSyncData) {
      setActiveTab('import');
      setValidationResult(validateBackupData(incomingSyncData));
    } else if (isOpen) {
      setActiveTab(initialTab);
      setImportSuccessMessage(null);
    }
  }, [isOpen, initialTab, incomingSyncData]);

  // Generate current backup snapshot memoized
  const currentBackup = useMemo(() => {
    return createBackupData(items || [], departments || [], {
      theme,
      sortMode,
      displayMode,
    });
  }, [items, departments, theme, sortMode, displayMode]);

  const syncUrl = useMemo(() => {
    if (!isOpen || typeof window === 'undefined') return '';
    try {
      return generateSyncUrl(currentBackup);
    } catch (e) {
      console.error('Failed to generate sync URL', e);
      return '';
    }
  }, [isOpen, currentBackup]);

  // If sync url is unusually massive (e.g. over 2,200 chars for QR Level L)
  const isQrTooBig = syncUrl.length > 2200;

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(syncUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch (e) {
      console.error('Failed to copy link', e);
    }
  };

  const handleCopyJson = async () => {
    try {
      const jsonStr = JSON.stringify(currentBackup, null, 2);
      await navigator.clipboard.writeText(jsonStr);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2200);
    } catch (e) {
      console.error('Failed to copy JSON', e);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Grocery List Multi-Device Sync',
          text: `Here is the instant sync link for my grocery list (${items.length} items, ${departments.length} categories):`,
          url: syncUrl,
        });
      } catch (e) {
        // Canceled
      }
    } else {
      handleCopyLink();
    }
  };

  const handleDownloadFile = () => {
    downloadBackupJSON(currentBackup, 'Grocery-Master.json');
  };

  // Handle file select/drop for import
  const handleFile = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setPasteText(text);
      const result = validateBackupData(text);
      setValidationResult(result);
    };
    reader.readAsText(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handlePasteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setPasteText(text);
    if (!text.trim()) {
      setValidationResult(null);
      return;
    }
    const result = validateBackupData(text);
    setValidationResult(result);
  };

  const handleExecuteImport = (mode: 'merge' | 'replace') => {
    const targetData = validationResult?.data || incomingSyncData;
    if (!targetData) return;

    onImportData(targetData, mode);
    setImportSuccessMessage(
      mode === 'merge'
        ? `Successfully merged ${targetData.items.length} items and categories!`
        : `Successfully restored ${targetData.items.length} items from backup!`
    );

    if (onClearIncomingSync) {
      onClearIncomingSync();
    }

    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-2xl max-h-[92vh] flex flex-col bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Multi-Device Sync & Backup
                </h2>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Instant • No Login
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Transfer your shopping list, custom categories, and saved words effortlessly
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-3 p-1.5 mx-5 mt-4 bg-slate-100 dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700/60">
          <button
            type="button"
            onClick={() => setActiveTab('sync')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
              activeTab === 'sync'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <QrCode className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Mobile & PC Sync</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('export')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
              activeTab === 'export'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Download className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Export Backup</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('import')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer relative ${
              activeTab === 'import'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Import & Restore</span>
            {incomingSyncData && (
              <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            )}
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* TAB 1: MULTI-DEVICE SYNC (QR CODE & LINK) */}
          {activeTab === 'sync' && (
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-blue-500/10 dark:from-emerald-950/40 dark:via-teal-950/40 dark:to-blue-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-600 text-white shrink-0 mt-0.5">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Instant Multi-Device Sync
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      No accounts or passwords needed. Scan this QR code with your phone camera or copy the sync link to open your live shopping list on any phone, tablet, or PC!
                    </p>
                  </div>
                </div>
              </div>

              {/* QR Code Card */}
              <div className="flex flex-col sm:flex-row items-center gap-5 p-4 sm:p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 shrink-0 flex items-center justify-center">
                  {syncUrl && !isQrTooBig ? (
                    <QRCodeSVG
                      value={syncUrl}
                      size={176}
                      level="L"
                      bgColor="#ffffff"
                      fgColor="#0f172a"
                      marginSize={1}
                      className="w-44 h-44 sm:w-44 sm:h-44 rounded-lg"
                    />
                  ) : isQrTooBig ? (
                    <div className="w-44 h-44 flex flex-col items-center justify-center p-3 text-center bg-slate-50 rounded-lg">
                      <AlertCircle className="w-8 h-8 text-amber-500 mb-2" />
                      <p className="text-xs font-bold text-slate-800">Extra Large List</p>
                      <p className="text-[10px] text-slate-500 mt-1">Use "Copy Sync Link" or "Export Backup" below</p>
                    </div>
                  ) : (
                    <div className="w-44 h-44 flex items-center justify-center text-slate-400">
                      <RefreshCw className="w-6 h-6 animate-spin" />
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-3 text-center sm:text-left">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-2">
                      <Laptop className="w-4 h-4 text-emerald-600" />
                      <span>Scan with Phone Camera</span>
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Point your phone’s camera app at the code. Tap the notification banner to instantly open and transfer your list!
                    </p>
                  </div>

                  {/* Summary of Data transferred */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 pt-1">
                    <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300">
                      📦 {items.length} items
                    </span>
                    <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300">
                      🏷️ {departments.length} categories
                    </span>
                    <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-300">
                      ✨ {currentBackup.metadata.savedWordsCount} saved words
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Link Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy Sync Link</span>
                        </>
                      )}
                    </button>

                    {typeof navigator !== 'undefined' && 'share' in navigator && (
                      <button
                        type="button"
                        onClick={handleNativeShare}
                        className="py-2.5 px-4 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>Share</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EXPORT BACKUP FILE */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 rounded-2xl">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-blue-600 text-white shrink-0">
                    <FileJson className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Single JSON Backup File
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Export an all-in-one backup containing your complete list, department order, custom categories, icons, and keyword dictionary.
                    </p>
                  </div>
                </div>
              </div>

              {/* Data Summary Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                  <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">
                    Grocery Items
                  </span>
                  <span className="text-xl font-black text-slate-900 dark:text-white">
                    {items.length}
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    ({items.filter((i) => !i.completed).length} needed)
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                  <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">
                    Departments
                  </span>
                  <span className="text-xl font-black text-slate-900 dark:text-white">
                    {departments.length}
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    ({departments.filter((d) => d.isCustom).length} custom)
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                  <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">
                    Saved Words
                  </span>
                  <span className="text-xl font-black text-slate-900 dark:text-white">
                    {currentBackup.metadata.savedWordsCount}
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    auto-categorize
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
                  <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">
                    Format
                  </span>
                  <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                    JSON v1
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    portable
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadFile}
                  className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download 'Grocery-Master' (.json)</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="py-3 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {copiedJson ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span>Copied JSON!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy JSON Text</span>
                    </>
                  )}
                </button>
              </div>

              {/* Preview Collapsible Code Box */}
              <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2 px-1">
                  <span>Grocery-Master.json</span>
                  <span>{JSON.stringify(currentBackup).length} bytes</span>
                </div>
                <pre className="text-[11px] font-mono text-emerald-400 max-h-32 overflow-y-auto p-2 bg-slate-950/80 rounded-xl whitespace-pre-wrap select-all">
                  {JSON.stringify(currentBackup, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 3: IMPORT & RESTORE */}
          {activeTab === 'import' && (
            <div className="space-y-4">
              {incomingSyncData && (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-500/80 rounded-2xl animate-in zoom-in-95">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-emerald-600 text-white shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                        Incoming Device Sync Detected!
                      </h3>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                        Received sync payload with {incomingSyncData.items.length} items and {incomingSyncData.departments.length} categories from your other device.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {importSuccessMessage && (
                <div className="p-4 bg-emerald-100 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-700 rounded-2xl text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{importSuccessMessage}</span>
                </div>
              )}

              {/* Upload Drop Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`p-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  dragActive
                    ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30'
                    : 'border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 bg-slate-50/50 dark:bg-slate-800/30'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2">
                  <FileUp className="w-6 h-6" />
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                  Click to select backup file, or drag and drop here
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Supports .json backup files exported from any device
                </p>
              </div>

              {/* Paste JSON text area */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Or Paste JSON Backup String:
                </label>
                <textarea
                  value={pasteText}
                  onChange={handlePasteChange}
                  placeholder='Paste JSON here (e.g. {"version": 1, "items": [...], "departments": [...]})'
                  rows={3}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>

              {/* Validation Feedback & Apply Controls */}
              {validationResult && (
                <div className="space-y-3 pt-1">
                  {validationResult.isValid && validationResult.stats ? (
                    <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Valid Backup File Verified</span>
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {new Date(validationResult.stats.exportedDate).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Stats badge grid */}
                      <div className="grid grid-cols-3 gap-2">
                        <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-900 text-center">
                          <span className="text-[10px] text-slate-400 block">Total Items</span>
                          <span className="text-sm font-black text-slate-900 dark:text-white">
                            {validationResult.stats.itemCount}
                          </span>
                        </div>
                        <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-900 text-center">
                          <span className="text-[10px] text-slate-400 block">Categories</span>
                          <span className="text-sm font-black text-slate-900 dark:text-white">
                            {validationResult.stats.departmentCount}
                          </span>
                        </div>
                        <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-900 text-center">
                          <span className="text-[10px] text-slate-400 block">Saved Words</span>
                          <span className="text-sm font-black text-slate-900 dark:text-white">
                            {validationResult.stats.savedWordsCount}
                          </span>
                        </div>
                      </div>

                      {/* Restore Action Buttons */}
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleExecuteImport('merge')}
                          className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                        >
                          <ArrowRightLeft className="w-4 h-4" />
                          <span>Merge with Current List</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleExecuteImport('replace')}
                          className="py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-4 h-4" />
                          <span>Replace All</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 rounded-2xl flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                      <div>
                        <span className="font-bold block">Invalid Backup Content</span>
                        <span>{validationResult.error}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>Encrypted local client storage & transfers</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
