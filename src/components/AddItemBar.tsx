import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Sparkles, Star, ChevronDown } from 'lucide-react';
import { UNIT_OPTIONS, guessDepartment } from '../data/departments';
import { Department, DepartmentId, GroceryItem, UnitType } from '../types';
import { DepartmentIcon } from './DepartmentIcon';

interface AddItemBarProps {
  departments: Department[];
  onAddItem: (item: Omit<GroceryItem, 'id' | 'createdAt' | 'updatedAt' | 'completed'>) => void;
}

export const AddItemBar: React.FC<AddItemBarProps> = ({
  departments,
  onAddItem,
}) => {
  // Sort departments in ascending alphabetical order (A-Z)
  const sortedDepartments = useMemo(() => {
    return [...departments].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
    );
  }, [departments]);

  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState<number>(1);
  const [unit, setUnit] = useState<UnitType | string>('pcs');
  const [departmentId, setDepartmentId] = useState<DepartmentId>(() => departments[0]?.id || 'other');
  const [isAutoDepartment, setIsAutoDepartment] = useState<boolean>(true);
  const [priority, setPriority] = useState(false);

  // If departmentId is no longer in departments list, fallback
  useEffect(() => {
    if (!departments.some((d) => d.id === departmentId) && departments.length > 0) {
      setDepartmentId(departments[0].id);
    }
  }, [departments, departmentId]);

  // Auto-detect department as user types unless manually overridden
  useEffect(() => {
    if (name.trim() && isAutoDepartment) {
      const guessed = guessDepartment(name, departments);
      setDepartmentId(guessed);
    }
  }, [name, isAutoDepartment, departments]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddItem({
      name: name.trim(),
      quantity: Number(quantity) > 0 ? Number(quantity) : 1,
      unit,
      departmentId,
      priority,
    });

    // Reset Form
    setName('');
    setQuantity(1);
    setUnit('pcs');
    setPriority(false);
    setIsAutoDepartment(true);
    setDepartmentId(departments[0]?.id || 'other');
  };

  const handleDepartmentChange = (id: DepartmentId) => {
    setDepartmentId(id);
    setIsAutoDepartment(false);
  };

  const currentDepartment = departments.find((d) => d.id === departmentId) ||
    departments[0] || {
      id: 'other',
      name: 'Other',
      icon: 'Tag',
      color: 'text-slate-700 dark:text-slate-400',
      bgColor: 'bg-slate-50 dark:bg-slate-900',
      borderColor: 'border-slate-200 dark:border-slate-800',
      sortOrder: 99,
      keywords: [],
    };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-sm mb-6 transition-all"
    >
      {/* Primary Input Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        {/* Item Name Input */}
        <div className="relative flex-1">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="What do you need to buy? (e.g. Apples, Milk, Bread...)"
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all font-medium"
          />
          {name.trim() && isAutoDepartment && (
            <span
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 px-2 py-0.5 rounded-md flex items-center gap-1 border border-emerald-200/60 dark:border-emerald-800/60 pointer-events-none"
              title="Auto-categorized by item name"
            >
              <Sparkles className="w-3 h-3" />
              {currentDepartment.name.split('&')[0]}
            </span>
          )}
        </div>

        {/* Quantity and Unit Inputs */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Quantity Controls */}
          <div className="flex items-center bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl overflow-hidden px-1 py-0.5">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(0.5, q > 1 ? q - 1 : q - 0.5))}
              className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-sm font-bold rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              -
            </button>
            <input
              type="number"
              step="any"
              min="0.1"
              value={quantity}
              onChange={(e) => setQuantity(parseFloat(e.target.value) || 1)}
              className="w-11 text-center bg-transparent font-bold text-sm text-slate-900 dark:text-white focus:outline-hidden"
            />
            <button
              type="button"
              onClick={() => setQuantity((q) => (q < 1 ? q + 0.5 : q + 1))}
              className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-sm font-bold rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              +
            </button>
          </div>

          {/* Unit Selector */}
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="px-2.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl text-slate-800 dark:text-slate-200 text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-emerald-500/50 cursor-pointer"
          >
            {UNIT_OPTIONS.map((u) => (
              <option key={u.value} value={u.value}>
                {u.value}
              </option>
            ))}
          </select>

          {/* Priority Star Button */}
          <button
            type="button"
            onClick={() => setPriority(!priority)}
            className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
              priority
                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-500'
                : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/80 text-slate-400 hover:text-amber-500'
            }`}
            title={priority ? 'High Priority Item' : 'Mark High Priority'}
          >
            <Star className={`w-4 h-4 ${priority ? 'fill-amber-400 text-amber-500' : ''}`} />
          </button>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!name.trim()}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Department Picker */}
      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2 text-xs">
        <span className="text-slate-500 font-medium">Department:</span>
        <div className="relative inline-block">
          <select
            value={departmentId}
            onChange={(e) => handleDepartmentChange(e.target.value as DepartmentId)}
            className={`pl-8 pr-7 py-1 rounded-lg text-xs font-semibold border focus:outline-hidden cursor-pointer appearance-none ${currentDepartment.bgColor} ${currentDepartment.color} ${currentDepartment.borderColor}`}
          >
            {sortedDepartments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </select>
          <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
            <DepartmentIcon iconName={currentDepartment.icon} id={departmentId} className="w-3.5 h-3.5" />
          </div>
          <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
        </div>
      </div>
    </form>
  );
};
