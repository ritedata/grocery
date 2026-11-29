import React, { useState, useEffect } from 'react';
import {
  Check,
  ShoppingBag,
  CheckCircle2,
  CheckCheck,
  RotateCcw,
  ArrowLeft,
  MapPin,
  Layers,
  ArrowDownAZ,
  X,
  AlertCircle,
  ChevronDown,
} from 'lucide-react';
import { Department, GroceryItem } from '../types';
import { DepartmentIcon } from './DepartmentIcon';

export type StoreGroupBy = 'department' | 'aisle' | 'ungrouped';

const STORE_GROUP_STORAGE_KEY = 'grocery_store_group_mode';

interface ShoppingStoreModeProps {
  isOpen: boolean;
  onClose: () => void;
  items: GroceryItem[];
  departments: Department[];
  onToggleComplete: (id: string) => void;
  onCompleteTagging?: (itemIds: string[]) => void;
  onTagAll?: () => void;
  onUntagAll?: () => void;
  onUncheckAll: () => void;
}

export const ShoppingStoreMode: React.FC<ShoppingStoreModeProps> = ({
  isOpen,
  onClose,
  items,
  departments,
  onToggleComplete,
  onCompleteTagging,
  onTagAll: _onTagAll,
  onUntagAll,
  onUncheckAll,
}) => {
  const [groupBy, setGroupBy] = useState<StoreGroupBy>('department');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [tempCompletedIds, setTempCompletedIds] = useState<Set<string>>(new Set());
  const [confirmAction, setConfirmAction] = useState<
    'tag-all' | 'untag-all' | 'reset-all' | 'exit' | null
  >(null);

  // Reset temporary completion state whenever store mode is closed or opened
  useEffect(() => {
    if (!isOpen) {
      setTempCompletedIds(new Set());
      setConfirmAction(null);
      setSelectedLocation('all');
    }
  }, [isOpen]);

  // Load and keep in sync with local grouping preferences
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE_GROUP_STORAGE_KEY);
      if (saved === 'aisle' || saved === 'department' || saved === 'ungrouped') {
        setGroupBy(saved);
      }
    } catch {
      // ignore localStorage errors
    }
  }, [isOpen]);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_GROUP_STORAGE_KEY, groupBy);
    } catch {
      // ignore
    }
  }, [groupBy]);

  // Handle ESC key to dismiss confirmation modals or request store exit
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        if (confirmAction) {
          setConfirmAction(null);
        } else if (tempCompletedIds.size > 0) {
          setConfirmAction('exit');
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmAction, isOpen, onClose, tempCompletedIds.size]);

  const deptMap: Record<string, Department> = {};
  departments.forEach((d) => {
    deptMap[d.id] = d;
  });

  // Store mode screen only lists untagged items
  const untaggedItems = items.filter((i) => !i.completed);

  // Extract unique Store Locations from untagged items
  const storeLocations = React.useMemo(() => {
    const counts: Record<string, number> = {};
    let unassigned = 0;
    untaggedItems.forEach((item) => {
      const loc = item.aisle?.trim();
      if (loc) {
        counts[loc] = (counts[loc] || 0) + 1;
      } else {
        unassigned++;
      }
    });

    const list = Object.keys(counts)
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
      .map((name) => ({ name, count: counts[name] }));

    return {
      locations: list,
      unassignedCount: unassigned,
    };
  }, [untaggedItems]);

  // Filter untagged items by selected Store Location
  const filteredUntaggedItems = React.useMemo(() => {
    if (selectedLocation === 'all') return untaggedItems;
    if (selectedLocation === '__unassigned__') {
      return untaggedItems.filter((item) => !item.aisle || !item.aisle.trim());
    }
    const target = selectedLocation.trim().toLowerCase();
    return untaggedItems.filter(
      (item) => item.aisle && item.aisle.trim().toLowerCase() === target
    );
  }, [untaggedItems, selectedLocation]);

  const totalInStore = filteredUntaggedItems.length;
  const tempCount = filteredUntaggedItems.filter((i) => tempCompletedIds.has(i.id)).length;
  const percent = totalInStore > 0 ? Math.round((tempCount / totalInStore) * 100) : 0;
  const allDone = untaggedItems.length === 0 && items.length > 0;

  // Toggle temporary tagging (disables/enables item without removing from list)
  const handleToggleTempComplete = (itemId: string) => {
    setTempCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };

  // Tag All: Temporarily completes (disables) all remaining untagged items in current location view
  const handleConfirmTagAll = () => {
    const idsToTag = filteredUntaggedItems.map((i) => i.id);
    setTempCompletedIds((prev) => new Set([...prev, ...idsToTag]));
    setConfirmAction(null);
  };

  // Untag All: Completes tagging for all temporarily tagged items, permanently removing them from store mode
  const handleConfirmCompleteTagging = () => {
    const idsToComplete = Array.from(tempCompletedIds);
    if (idsToComplete.length > 0) {
      if (onCompleteTagging) {
        onCompleteTagging(idsToComplete);
      } else {
        idsToComplete.forEach((id) => onToggleComplete(id));
      }
    }
    setTempCompletedIds(new Set());
    setConfirmAction(null);
  };

  // Exit handling: prompt if items are temporarily tagged
  const handleRequestClose = () => {
    if (tempCompletedIds.size > 0) {
      setConfirmAction('exit');
    } else {
      onClose();
    }
  };

  // --- 1. Department Grouping (Only Untagged Items Listed) ---
  const deptGrouped: Record<string, GroceryItem[]> = {};
  filteredUntaggedItems.forEach((item) => {
    if (!deptGrouped[item.departmentId]) {
      deptGrouped[item.departmentId] = [];
    }
    deptGrouped[item.departmentId].push(item);
  });

  // Sort items inside each department in ascending alphabetical order
  Object.keys(deptGrouped).forEach((deptId) => {
    deptGrouped[deptId].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
    );
  });

  // Sort departments ascending alphabetically (A-Z)
  const sortedDepartmentIds = Object.keys(deptGrouped).sort((a, b) => {
    const nameA = deptMap[a]?.name ?? a;
    const nameB = deptMap[b]?.name ?? b;
    return nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
  });

  // --- 2. Store Location Grouping (Only Untagged Items Listed) ---
  const aisleGrouped: Record<string, GroceryItem[]> = {};
  const UNASSIGNED_KEY = '__NO_AISLE__';

  filteredUntaggedItems.forEach((item) => {
    const aisleKey = item.aisle?.trim() ? item.aisle.trim() : UNASSIGNED_KEY;
    if (!aisleGrouped[aisleKey]) {
      aisleGrouped[aisleKey] = [];
    }
    aisleGrouped[aisleKey].push(item);
  });

  // Sort items inside each aisle in ascending alphabetical order
  Object.keys(aisleGrouped).forEach((aisleKey) => {
    aisleGrouped[aisleKey].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
    );
  });

  const sortedAisleKeys = Object.keys(aisleGrouped).sort((a, b) => {
    if (a === UNASSIGNED_KEY) return 1; // Put unassigned at the end
    if (b === UNASSIGNED_KEY) return -1;
    return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
  });

  // --- 3. Ungrouped (All Untagged Items in Ascending Order A-Z) ---
  const ungroupedSortedItems = [...filteredUntaggedItems].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden animate-in fade-in duration-200">
      {/* Top Navigation Bar */}
      <div className="p-3.5 sm:p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <button
          onClick={handleRequestClose}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold rounded-xl text-xs sm:text-sm transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Store</span>
        </button>

        <div className="text-center px-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 justify-center">
            <ShoppingBag className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Store Mode
          </h2>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold break-words">
            {tempCount} of {totalInStore} items tagged ({percent}%)
            {selectedLocation !== 'all' && (
              <span className="text-amber-600 dark:text-amber-400 font-bold ml-1">
                • {selectedLocation === '__unassigned__' ? 'Unassigned' : selectedLocation}
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Tag All Button: Temporarily tags all items in current view */}
          <button
            type="button"
            id="store-tag-all-btn"
            onClick={() => setConfirmAction('tag-all')}
            disabled={totalInStore === 0 || tempCount === totalInStore}
            className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-emerald-700 dark:text-emerald-400 font-semibold rounded-xl text-xs transition-colors disabled:opacity-40 cursor-pointer flex items-center gap-1"
            title="Tag All items (Temporarily mark all as acquired)"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tag All</span>
          </button>

          {/* Untag All Button: Per user specification, Complete tagging is done by clicking 'Untag All' */}
          <button
            type="button"
            id="store-untag-all-btn"
            onClick={() => setConfirmAction('untag-all')}
            disabled={tempCount === 0}
            className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs transition-colors disabled:opacity-40 cursor-pointer flex items-center gap-1"
            title="Untag All / Complete tagging (Removes tagged items from store list)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Untag All</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-slate-100 dark:bg-slate-900 shrink-0">
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Store Location Filter & Grouping Mode Selector Bar */}
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs px-3 sm:px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 max-w-2xl mx-auto">
          {/* Store Location Filter */}
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <div
              className={`flex items-center rounded-xl px-2.5 py-1.5 text-xs border transition-colors shadow-xs w-full sm:w-auto ${
                selectedLocation !== 'all'
                  ? 'bg-amber-100 dark:bg-amber-950/80 border-amber-400 dark:border-amber-600 text-amber-950 dark:text-amber-100 font-bold'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white'
              }`}
            >
              <MapPin
                className={`w-3.5 h-3.5 mr-1.5 shrink-0 ${
                  selectedLocation !== 'all'
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              />
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mr-1 shrink-0">
                Location:
              </span>
              <select
                id="store-mode-location-select"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="bg-transparent font-bold text-slate-900 dark:text-white focus:outline-hidden cursor-pointer flex-1"
                title="Filter by Store Location"
                aria-label="Filter by Store Location in Store Mode"
              >
                <option
                  value="all"
                  className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  All Locations ({untaggedItems.length})
                </option>
                {storeLocations.unassignedCount > 0 && (
                  <option
                    value="__unassigned__"
                    className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    Unassigned Location ({storeLocations.unassignedCount})
                  </option>
                )}
                {storeLocations.locations.map((loc) => (
                  <option
                    key={loc.name}
                    value={loc.name}
                    className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {loc.name} ({loc.count})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 ml-1 text-slate-500 dark:text-slate-400 pointer-events-none shrink-0" />
            </div>

            {selectedLocation !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedLocation('all')}
                className="p-1.5 text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl border border-slate-300 dark:border-slate-700 transition-colors shrink-0 flex items-center gap-1 cursor-pointer"
                title="Clear location filter"
              >
                <X className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px] font-semibold">Clear</span>
              </button>
            )}
          </div>

          {/* Grouping Mode Selector */}
          <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-950/80 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-inner gap-1 shrink-0">
            <button
              type="button"
              id="store-group-by-dept-btn"
              onClick={() => setGroupBy('department')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                groupBy === 'department'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white dark:hover:bg-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>Department</span>
            </button>

            <button
              type="button"
              id="store-group-by-aisle-btn"
              onClick={() => setGroupBy('aisle')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                groupBy === 'aisle'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white dark:hover:bg-slate-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Store Location</span>
            </button>

            <button
              type="button"
              id="store-group-by-ungrouped-btn"
              onClick={() => setGroupBy('ungrouped')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                groupBy === 'ungrouped'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white dark:hover:bg-slate-900'
              }`}
            >
              <ArrowDownAZ className="w-3.5 h-3.5 shrink-0" />
              <span>A–Z</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Items List (Only Untagged Items Listed; Tagged Items Are Disabled) */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 max-w-2xl mx-auto w-full">
        {items.length === 0 ? (
          <div className="my-12 text-center space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl shadow-xs">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full flex items-center justify-center mx-auto mb-2">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Your Shopping List is Empty</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto">
              Add grocery items in the main list before entering Store Mode.
            </p>
            <button
              onClick={onClose}
              className="mt-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-xs"
            >
              Back to Grocery List
            </button>
          </div>
        ) : allDone ? (
          <div className="my-12 text-center space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl shadow-xs">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-2">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">All Items Acquired! 🎉</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto">
              You've completed your supermarket trip. All items have been tagged and completed!
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction('reset-all')}
                className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Untag All Items</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-xs transition-all cursor-pointer text-xs"
              >
                Back to Grocery List
              </button>
            </div>
          </div>
        ) : filteredUntaggedItems.length === 0 && untaggedItems.length > 0 ? (
          <div className="my-12 text-center space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl shadow-xs">
            <div className="w-16 h-16 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center mx-auto mb-2">
              <MapPin className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              No Items at This Store Location
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto">
              All items in{' '}
              <span className="font-bold text-slate-800 dark:text-slate-200">
                "{selectedLocation === '__unassigned__' ? 'Unassigned Location' : selectedLocation}"
              </span>{' '}
              have already been acquired or none match this filter.
            </p>
            <button
              onClick={() => setSelectedLocation('all')}
              className="mt-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-xs"
            >
              Show All Locations ({untaggedItems.length})
            </button>
          </div>
        ) : groupBy === 'department' ? (
          /* Grouped by Department */
          sortedDepartmentIds.map((deptId) => {
            const dept = deptMap[deptId] || {
              id: deptId,
              name: deptId.charAt(0).toUpperCase() + deptId.slice(1),
              icon: 'Tag',
              color: 'text-slate-200',
              bgColor: 'bg-slate-900',
              borderColor: 'border-slate-800',
              sortOrder: 99,
            };
            const deptItems = deptGrouped[deptId];
            if (!deptItems || deptItems.length === 0) return null;

            const remainingInDept = deptItems.filter((i) => !tempCompletedIds.has(i.id)).length;

            return (
              <div key={deptId} className="space-y-3">
                {/* Department Header */}
                <div className="flex items-center gap-2 pb-1 border-b border-slate-200 dark:border-slate-800">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-slate-900 border border-emerald-100 dark:border-slate-800">
                    <DepartmentIcon iconName={dept.icon} id={dept.id} className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-800 dark:text-slate-200">
                    {dept.name}
                  </h3>
                  <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    {remainingInDept === 0 ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">All Tagged</span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">
                        {remainingInDept} {remainingInDept === 1 ? 'item' : 'items'} left
                      </span>
                    )}
                  </span>
                </div>

                {/* Cards for Items */}
                <div className="space-y-2.5">
                  {deptItems.map((item) => {
                    const isTemporarilyCompleted = tempCompletedIds.has(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`p-4 rounded-2xl border transition-all select-none flex items-center justify-between gap-3 ${
                          isTemporarilyCompleted
                            ? 'bg-slate-100/70 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800/60 opacity-60'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          {/* Check Box */}
                          <button
                            type="button"
                            onClick={() => handleToggleTempComplete(item.id)}
                            className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-90 ${
                              isTemporarilyCompleted
                                ? 'bg-emerald-500 border-emerald-500 text-white font-bold shadow-xs'
                                : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 bg-slate-50 dark:bg-slate-950 text-slate-400 dark:text-slate-600 hover:text-emerald-600 dark:hover:text-emerald-400'
                            }`}
                            title={
                              isTemporarilyCompleted
                                ? 'Temporarily tagged (Click to re-enable)'
                                : 'Tag / mark as acquired'
                            }
                          >
                            <Check
                              className={`w-5 h-5 stroke-[2.5] ${
                                isTemporarilyCompleted ? 'opacity-100' : 'opacity-30'
                              }`}
                            />
                          </button>

                          <div
                            className="min-w-0 flex-1 cursor-pointer"
                            onClick={() => handleToggleTempComplete(item.id)}
                          >
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`font-bold text-base sm:text-lg leading-tight break-words ${
                                  isTemporarilyCompleted
                                    ? 'line-through text-slate-400 dark:text-slate-500'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {item.name}
                              </span>
                              {isTemporarilyCompleted && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shrink-0">
                                  Tagged
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 flex-wrap mt-1">
                              {item.priority && (
                                <span className="inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 uppercase tracking-wide">
                                  Priority
                                </span>
                              )}
                              {item.note && (
                                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium break-words">
                                  Note: {item.note}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`inline-block px-3 py-1.5 rounded-xl text-sm font-extrabold border ${
                              isTemporarilyCompleted
                                ? 'bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-800'
                                : 'bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-slate-700'
                            }`}
                          >
                            {item.quantity} {item.unit}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        ) : groupBy === 'aisle' ? (
          /* Grouped by Aisle / Location */
          sortedAisleKeys.map((aisleKey) => {
            const aisleItems = aisleGrouped[aisleKey];
            const isUnassigned = aisleKey === UNASSIGNED_KEY;
            if (!aisleItems || aisleItems.length === 0) return null;

            const remainingInAisle = aisleItems.filter((i) => !tempCompletedIds.has(i.id)).length;

            return (
              <div key={aisleKey} className="space-y-3">
                {/* Aisle / Location Header */}
                <div className="flex items-center gap-2 pb-1 border-b border-slate-200 dark:border-slate-800">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      isUnassigned
                        ? 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                        : 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900/60'
                    }`}
                  >
                    <MapPin className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-800 dark:text-slate-200">
                    {isUnassigned ? 'Unassigned Location' : aisleKey}
                  </h3>
                  <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    {remainingInAisle === 0 ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">All Tagged</span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">
                        {remainingInAisle} {remainingInAisle === 1 ? 'item' : 'items'} left
                      </span>
                    )}
                  </span>
                </div>

                {/* Big Touchable Cards */}
                <div className="space-y-2.5">
                  {aisleItems.map((item) => {
                    const dept = deptMap[item.departmentId];
                    const isTemporarilyCompleted = tempCompletedIds.has(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`p-4 rounded-2xl border transition-all select-none flex items-center justify-between gap-3 ${
                          isTemporarilyCompleted
                            ? 'bg-slate-100/70 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800/60 opacity-60'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          {/* Check Box */}
                          <button
                            type="button"
                            onClick={() => handleToggleTempComplete(item.id)}
                            className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-90 ${
                              isTemporarilyCompleted
                                ? 'bg-emerald-500 border-emerald-500 text-white font-bold shadow-xs'
                                : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 bg-slate-50 dark:bg-slate-950 text-slate-400 dark:text-slate-600 hover:text-emerald-600 dark:hover:text-emerald-400'
                            }`}
                            title={
                              isTemporarilyCompleted
                                ? 'Temporarily tagged (Click to re-enable)'
                                : 'Tag / mark as acquired'
                            }
                          >
                            <Check
                              className={`w-5 h-5 stroke-[2.5] ${
                                isTemporarilyCompleted ? 'opacity-100' : 'opacity-30'
                              }`}
                            />
                          </button>

                          <div
                            className="min-w-0 flex-1 cursor-pointer"
                            onClick={() => handleToggleTempComplete(item.id)}
                          >
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`font-bold text-base sm:text-lg leading-tight break-words ${
                                  isTemporarilyCompleted
                                    ? 'line-through text-slate-400 dark:text-slate-500'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {item.name}
                              </span>
                              {isTemporarilyCompleted && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shrink-0">
                                  Tagged
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 flex-wrap mt-1">
                              {dept && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                  <DepartmentIcon
                                    iconName={dept.icon}
                                    id={dept.id}
                                    className="w-3 h-3 text-emerald-600 dark:text-emerald-400"
                                  />
                                  <span>{dept.name}</span>
                                </span>
                              )}
                              {item.priority && (
                                <span className="inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 uppercase tracking-wide">
                                  Priority
                                </span>
                              )}
                              {item.note && (
                                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium break-words">
                                  Note: {item.note}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`inline-block px-3 py-1.5 rounded-xl text-sm font-extrabold border ${
                              isTemporarilyCompleted
                                ? 'bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-800'
                                : 'bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-slate-700'
                            }`}
                          >
                            {item.quantity} {item.unit}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        ) : (
          /* Ungrouped - All Untagged Items in Ascending Order A-Z */
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-1 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                <ArrowDownAZ className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Untagged Items (Ascending A–Z)</span>
              </span>
              <span className="font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                {totalInStore - tempCount === 0 ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">All Tagged</span>
                ) : (
                  <span className="text-slate-500 dark:text-slate-400">{totalInStore - tempCount} remaining</span>
                )}
              </span>
            </div>

            <div className="space-y-2.5">
              {ungroupedSortedItems.map((item) => {
                const dept = deptMap[item.departmentId];
                const isTemporarilyCompleted = tempCompletedIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-2xl border transition-all select-none flex items-center justify-between gap-3 ${
                      isTemporarilyCompleted
                        ? 'bg-slate-100/70 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800/60 opacity-60'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      {/* Check Box */}
                      <button
                        type="button"
                        onClick={() => handleToggleTempComplete(item.id)}
                        className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-90 ${
                          isTemporarilyCompleted
                            ? 'bg-emerald-500 border-emerald-500 text-white font-bold shadow-xs'
                            : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 bg-slate-50 dark:bg-slate-950 text-slate-400 dark:text-slate-600 hover:text-emerald-600 dark:hover:text-emerald-400'
                        }`}
                        title={
                          isTemporarilyCompleted
                            ? 'Temporarily tagged (Click to re-enable)'
                            : 'Tag / mark as acquired'
                        }
                      >
                        <Check
                          className={`w-5 h-5 stroke-[2.5] ${
                            isTemporarilyCompleted ? 'opacity-100' : 'opacity-30'
                          }`}
                        />
                      </button>

                      <div
                        className="min-w-0 flex-1 cursor-pointer"
                        onClick={() => handleToggleTempComplete(item.id)}
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`font-bold text-base sm:text-lg leading-tight break-words ${
                              isTemporarilyCompleted
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {item.name}
                          </span>
                          {isTemporarilyCompleted && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shrink-0">
                              Tagged
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-wrap mt-1">
                          {dept && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                              <DepartmentIcon
                                iconName={dept.icon}
                                id={dept.id}
                                className="w-3 h-3 text-emerald-600 dark:text-emerald-400"
                              />
                              <span>{dept.name}</span>
                            </span>
                          )}
                          {item.priority && (
                            <span className="inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 uppercase tracking-wide">
                              Priority
                            </span>
                          )}
                          {item.note && (
                            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium break-words">
                              Note: {item.note}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block px-3 py-1.5 rounded-xl text-sm font-extrabold border ${
                          isTemporarilyCompleted
                            ? 'bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-800'
                            : 'bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-slate-700'
                        }`}
                      >
                        {item.quantity} {item.unit}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer Exit */}
      <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 text-center shrink-0">
        <button
          onClick={handleRequestClose}
          className="w-full max-w-sm py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-sm transition-all cursor-pointer shadow-md"
        >
          Exit Store
        </button>
      </div>

      {/* Confirmation Modal for Tag All */}
      {confirmAction === 'tag-all' && (
        <div
          id="store-confirm-tag-all-backdrop"
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmAction(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="store-confirm-tag-all-title"
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-150"
          >
            <div className="p-5 pb-4 flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                <CheckCheck className="w-6 h-6" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 id="store-confirm-tag-all-title" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    Tag All Items?
                  </h3>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg transition-colors cursor-pointer"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  Are you sure you want to mark all {totalInStore} items as temporarily tagged?
                  They will be disabled on the list until completed.
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmTagAll}
                className="px-4 py-2 font-bold text-xs sm:text-sm rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Tag All</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Untag All (Complete Tagging) */}
      {confirmAction === 'untag-all' && (
        <div
          id="store-confirm-untag-all-backdrop"
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmAction(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="store-confirm-untag-all-title"
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-150"
          >
            <div className="p-5 pb-4 flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                <RotateCcw className="w-6 h-6" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 id="store-confirm-untag-all-title" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    Complete Tagging?
                  </h3>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg transition-colors cursor-pointer"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  Are you sure you want to complete tagging for {tempCount} tagged {tempCount === 1 ? 'item' : 'items'}?
                  This will finalize their completion and remove them from the store list.
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmCompleteTagging}
                className="px-4 py-2 font-bold text-xs sm:text-sm rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Check className="w-4 h-4" />
                <span>Complete Tagging</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Resetting All Checks from Celebration Screen */}
      {confirmAction === 'reset-all' && (
        <div
          id="store-confirm-reset-all-backdrop"
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmAction(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="store-confirm-reset-all-title"
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-150"
          >
            <div className="p-5 pb-4 flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 bg-amber-50 dark:bg-amber-500/20 border border-amber-200 dark:border-amber-500/30 text-amber-600 dark:text-amber-400">
                <RotateCcw className="w-6 h-6" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 id="store-confirm-reset-all-title" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    Untag All Items?
                  </h3>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg transition-colors cursor-pointer"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  Are you sure you want to untag all items? All items will return to your store list.
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onUntagAll) onUntagAll();
                  else onUncheckAll();
                  setConfirmAction(null);
                }}
                className="px-4 py-2 font-bold text-xs sm:text-sm rounded-xl bg-amber-600 hover:bg-amber-500 text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Untag All</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal when Exiting with Temporarily Tagged Items */}
      {confirmAction === 'exit' && (
        <div
          id="store-confirm-exit-backdrop"
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmAction(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="store-confirm-exit-title"
            className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-150"
          >
            <div className="p-5 pb-4 flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 bg-amber-50 dark:bg-amber-500/20 border border-amber-200 dark:border-amber-500/30 text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-6 h-6" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 id="store-confirm-exit-title" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    Exit Store Mode?
                  </h3>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg transition-colors cursor-pointer"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  You have {tempCount} temporarily tagged {tempCount === 1 ? 'item' : 'items'}. Would you like to complete tagging before exiting?
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="w-full sm:w-auto px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer order-3 sm:order-1"
              >
                Stay
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmAction(null);
                  onClose();
                }}
                className="w-full sm:w-auto px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer order-2"
              >
                Exit Without Saving
              </button>
              <button
                type="button"
                onClick={() => {
                  handleConfirmCompleteTagging();
                  onClose();
                }}
                className="w-full sm:w-auto px-4 py-2 font-bold text-xs sm:text-sm rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs order-1 sm:order-3"
              >
                <Check className="w-4 h-4" />
                <span>Complete & Exit</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
