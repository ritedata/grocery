import React from 'react';
import {
  Search,
  X,
  ArrowUpDown,
  SlidersHorizontal,
  Plus,
  CheckCheck,
  RotateCcw,
  MapPin,
  ChevronDown,
} from 'lucide-react';
import { CompletedDisplayMode, Department, DepartmentId, GroceryItem, SortMode } from '../types';
import { DepartmentIcon } from './DepartmentIcon';

interface FilterAndSortBarProps {
  items: GroceryItem[];
  departments: Department[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedDepartment: DepartmentId | 'all';
  onSelectDepartment: (dept: DepartmentId | 'all') => void;
  selectedLocation: string;
  onSelectLocation: (loc: string) => void;
  statusFilter: 'all' | 'active' | 'completed';
  onStatusFilterChange: (status: 'all' | 'active' | 'completed') => void;
  sortMode: SortMode;
  onSortModeChange: (mode: SortMode) => void;
  displayMode?: CompletedDisplayMode;
  onDisplayModeChange?: (mode: CompletedDisplayMode) => void;
  onOpenManageDepartments?: () => void;
  onTagAll?: () => void;
  onUntagAll?: () => void;
}

export const FilterAndSortBar: React.FC<FilterAndSortBarProps> = ({
  items,
  departments,
  searchQuery,
  onSearchChange,
  selectedDepartment,
  onSelectDepartment,
  selectedLocation,
  onSelectLocation,
  statusFilter,
  onStatusFilterChange,
  sortMode,
  onSortModeChange,
  onOpenManageDepartments,
  onTagAll,
  onUntagAll,
}) => {
  // Sort departments in ascending alphabetical order (A-Z)
  const sortedDepartments = React.useMemo(() => {
    return [...departments].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
    );
  }, [departments]);

  // Calculate item counts per department
  const departmentCounts: Record<string, number> = {};
  items.forEach((item) => {
    departmentCounts[item.departmentId] = (departmentCounts[item.departmentId] || 0) + 1;
  });

  // Calculate unique Store Locations from items
  const storeLocations = React.useMemo(() => {
    const counts: Record<string, number> = {};
    let unassigned = 0;
    items.forEach((item) => {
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
  }, [items]);

  const activeCount = items.filter((i) => !i.completed).length;
  const completedCount = items.filter((i) => i.completed).length;

  return (
    <div className="space-y-3 mb-5">
      {/* Search Input, Sort & Display Controls */}
      <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search items, notes, departments, or locations..."
            className="w-full pl-9 pr-9 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500/40 shadow-2xs"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters and Sorting Dropdowns */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Status Filter Toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs font-semibold">
            <button
              onClick={() => onStatusFilterChange('all')}
              className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              All ({items.length})
            </button>
            <button
              onClick={() => onStatusFilterChange('active')}
              className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                statusFilter === 'active'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              onClick={() => onStatusFilterChange('completed')}
              className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                statusFilter === 'completed'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Done ({completedCount})
            </button>
          </div>

          {/* Store Location Filter Dropdown */}
          <div
            className={`flex items-center rounded-xl px-2.5 py-1.5 text-xs border transition-colors shadow-xs ${
              selectedLocation !== 'all'
                ? 'bg-amber-100 dark:bg-amber-950/80 border-amber-400 dark:border-amber-600 text-amber-950 dark:text-amber-100 font-bold'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white hover:bg-slate-200/80 dark:hover:bg-slate-700'
            }`}
          >
            <MapPin
              className={`w-3.5 h-3.5 mr-1.5 shrink-0 ${
                selectedLocation !== 'all'
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            />
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mr-1 hidden sm:inline">
              Location:
            </span>
            <select
              id="filter-store-location-select"
              value={selectedLocation}
              onChange={(e) => onSelectLocation(e.target.value)}
              className="bg-transparent font-bold text-slate-900 dark:text-white focus:outline-hidden cursor-pointer"
              title="Filter by Store Location"
              aria-label="Filter by Store Location"
            >
              <option
                value="all"
                className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                All Locations ({items.length})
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

          {/* Sort Mode Dropdown */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-900 dark:text-white rounded-xl px-2.5 py-1.5 text-xs shadow-xs transition-colors">
            <ArrowUpDown className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 mr-1.5 shrink-0" />
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mr-1 hidden sm:inline">
              Sort:
            </span>
            <select
              value={sortMode}
              onChange={(e) => onSortModeChange(e.target.value as SortMode)}
              className="bg-transparent font-bold text-slate-900 dark:text-white focus:outline-hidden cursor-pointer"
              title="Sort grocery list"
              aria-label="Sort grocery list"
            >
              <option
                value="department"
                className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                Supermarket Route
              </option>
              <option
                value="priority"
                className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                High Priority First
              </option>
              <option
                value="name-asc"
                className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                Alphabetical (A - Z)
              </option>
              <option
                value="name-desc"
                className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                Alphabetical (Z - A)
              </option>
              <option
                value="status"
                className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                Active First
              </option>
              <option
                value="quantity-desc"
                className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                Highest Quantity
              </option>
              <option
                value="date-newest"
                className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                Recently Added
              </option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 ml-1 text-slate-500 dark:text-slate-400 pointer-events-none shrink-0" />
          </div>

          {/* Separated Tag All & Untag All Buttons */}
          {onTagAll && items.length > 0 && (
            <button
              type="button"
              onClick={onTagAll}
              disabled={completedCount === items.length}
              className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-400 font-semibold rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:hover:bg-slate-100 dark:disabled:hover:bg-slate-800 flex items-center gap-1.5 shadow-2xs text-left"
              title="Tag All (Select which items are needed)"
            >
              <CheckCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Tag All (Select which items are needed)</span>
            </button>
          )}

          {onUntagAll && items.length > 0 && (
            <button
              type="button"
              onClick={onUntagAll}
              disabled={completedCount === 0}
              className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:hover:bg-slate-100 dark:disabled:hover:bg-slate-800 flex items-center gap-1.5 shadow-2xs text-left"
              title="Untag All (Select all items as needed)"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Untag All (Select all items as needed)</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Store Location Filter Banner */}
      {selectedLocation !== 'all' && (
        <div className="flex items-center gap-2 pt-0.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60 shadow-2xs">
            <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              Filtered by Store Location:{' '}
              <strong className="font-bold">
                {selectedLocation === '__unassigned__'
                  ? 'Unassigned Location'
                  : selectedLocation}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => onSelectLocation('all')}
              className="ml-1 p-0.5 hover:bg-amber-200 dark:hover:bg-amber-900/60 rounded-md transition-colors cursor-pointer"
              title="Clear Store Location filter"
              aria-label="Clear Store Location filter"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        </div>
      )}

      {/* Department Category Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs font-semibold">
        <button
          onClick={() => onSelectDepartment('all')}
          className={`px-3 py-1.5 rounded-xl border transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
            selectedDepartment === 'all'
              ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>All Departments</span>
          <span
            className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
              selectedDepartment === 'all'
                ? 'bg-slate-700 text-slate-100 dark:bg-slate-200 dark:text-slate-800'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            {items.length}
          </span>
        </button>

        {sortedDepartments.map((dept) => {
          const count = departmentCounts[dept.id] || 0;
          const isSelected = selectedDepartment === dept.id;

          return (
            <button
              key={dept.id}
              onClick={() => onSelectDepartment(dept.id)}
              className={`px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                isSelected
                  ? `${dept.bgColor} ${dept.color} ${dept.borderColor} font-bold shadow-xs`
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <DepartmentIcon iconName={dept.icon} id={dept.id} className="w-3.5 h-3.5" />
              <span>{dept.name.split('&')[0]}</span>
              {count > 0 && (
                <span
                  className={`ml-0.5 text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isSelected ? 'bg-white/80 dark:bg-slate-800/80' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}

        {onOpenManageDepartments && (
          <button
            onClick={onOpenManageDepartments}
            className="px-2.5 py-1.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 hover:text-emerald-600 hover:border-emerald-400 dark:hover:text-emerald-400 dark:hover:border-emerald-600 bg-white/50 dark:bg-slate-900/50 transition-colors cursor-pointer shrink-0 flex items-center gap-1"
            title="Add or delete departments"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Edit Categories</span>
          </button>
        )}
      </div>

      {/* Centered Instruction Text under Category Pills */}
      <div className="text-center pt-1.5 pb-0.5">
        <mark className="inline-block bg-yellow-300 dark:bg-yellow-400 text-slate-950 font-bold text-xs sm:text-sm px-3 py-1 rounded-md shadow-xs tracking-wide select-none border border-yellow-400/80 dark:border-yellow-500">
          *** Tag to select what items are NOT needed ***
        </mark>
      </div>
    </div>
  );
};
