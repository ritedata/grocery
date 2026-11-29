import React, { useState, useEffect, useMemo } from 'react';
import { X, Plus, Sparkles, Star, ChevronDown, ShoppingBag } from 'lucide-react';
import { UNIT_OPTIONS, guessDepartment } from '../data/departments';
import { Department, DepartmentId, GroceryItem, UnitType } from '../types';
import { DepartmentIcon } from './DepartmentIcon';

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  departments: Department[];
  onAddItem: (item: Omit<GroceryItem, 'id' | 'createdAt' | 'updatedAt' | 'completed'>) => void;
}

export const AddItemModal: React.FC<AddItemModalProps> = ({
  isOpen,
  onClose,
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
  const [aisle, setAisle] = useState('');
  const [note, setNote] = useState('');

  // When modal opens or departments change, make sure departmentId is valid
  useEffect(() => {
    if (isOpen) {
      if (!departments.some((d) => d.id === departmentId) && departments.length > 0) {
        setDepartmentId(departments[0].id);
      }
    }
  }, [isOpen, departments, departmentId]);

  // Auto-detect department as user types unless manually chosen
  useEffect(() => {
    if (name.trim() && isAutoDepartment) {
      const guessed = guessDepartment(name, departments);
      setDepartmentId(guessed);
    }
  }, [name, isAutoDepartment, departments]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddItem({
      name: name.trim(),
      quantity: Number(quantity) > 0 ? Number(quantity) : 1,
      unit,
      departmentId,
      priority,
      aisle: aisle.trim() ? aisle.trim() : undefined,
      note: note.trim() ? note.trim() : undefined,
    });

    // Reset Form
    setName('');
    setQuantity(1);
    setUnit('pcs');
    setPriority(false);
    setAisle('');
    setNote('');
    setIsAutoDepartment(true);
    setDepartmentId(departments[0]?.id || 'other');
    onClose();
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Add New Grocery Item
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Add an item to your grocery shopping list
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4">
          {/* Item Name Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Item Name *
            </label>
            <div className="relative">
              <input
                type="text"
                autoFocus
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Honeycrisp Apples, Oat Milk, Sourdough..."
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-medium"
              />
              {name.trim() && isAutoDepartment && (
                <span
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 px-2 py-0.5 rounded-md flex items-center gap-1 border border-emerald-200/60 dark:border-emerald-800/60 pointer-events-none"
                  title="Auto-categorized"
                >
                  <Sparkles className="w-3 h-3" />
                  Auto
                </span>
              )}
            </div>
          </div>

          {/* Department Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Department / Category (A–Z)
            </label>
            <div className="relative">
              <select
                value={departmentId}
                onChange={(e) => handleDepartmentChange(e.target.value as DepartmentId)}
                className="w-full pl-10 pr-9 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-emerald-500 cursor-pointer appearance-none"
              >
                {sortedDepartments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-600 dark:text-emerald-400">
                <DepartmentIcon iconName={currentDepartment.icon} id={departmentId} className="w-4 h-4" />
              </div>
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
            </div>
          </div>

          {/* Quantity & Unit Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Quantity
              </label>
              <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden px-1 py-0.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(0.5, q > 1 ? q - 1 : q - 0.5))}
                  className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-base font-bold rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  -
                </button>
                <input
                  type="number"
                  step="any"
                  min="0.1"
                  value={quantity}
                  onChange={(e) => setQuantity(parseFloat(e.target.value) || 1)}
                  className="w-full text-center bg-transparent font-bold text-sm text-slate-900 dark:text-white focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => (q < 1 ? q + 0.5 : q + 1))}
                  className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-base font-bold rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Unit
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                {UNIT_OPTIONS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.value} ({u.label})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional Store Location & Note */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Store Location (Opt)
              </label>
              <input
                type="text"
                value={aisle}
                onChange={(e) => setAisle(e.target.value)}
                placeholder="e.g. Produce Front, Shelf 3, Endcap"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Note (Opt)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. 2% or organic"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Priority Toggle */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setPriority(!priority)}
              className={`w-full py-2 px-3 rounded-xl border flex items-center justify-between text-xs font-semibold transition-colors cursor-pointer ${
                priority
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700/80 text-amber-700 dark:text-amber-400'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Star className={`w-4 h-4 ${priority ? 'fill-amber-400 text-amber-500' : 'text-slate-400'}`} />
                Mark as High Priority Item
              </span>
              <span className="text-[11px] font-bold">
                {priority ? 'Priority ON' : 'Off'}
              </span>
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add Item</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
