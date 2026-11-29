import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Layers,
  Sparkles,
  AlertTriangle,
  Check,
  Search,
  Pencil,
  Grid,
} from 'lucide-react';
import { Department, GroceryItem } from '../types';
import {
  AVAILABLE_DEPARTMENT_ICONS,
  DEPARTMENT_COLOR_PALETTES,
  DepartmentIcon,
} from './DepartmentIcon';
import { IconPickerModal } from './IconPickerModal';

interface ManageDepartmentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  departments: Department[];
  items: GroceryItem[];
  onAddDepartment: (newDept: Omit<Department, 'id' | 'sortOrder'>) => void;
  onUpdateDepartment?: (updatedDept: Department) => void;
  onDeleteDepartment: (
    deptId: string,
    reassignToDeptId?: string,
    deleteAssociatedItems?: boolean
  ) => void;
  onResetDepartments?: () => void;
}

export const ManageDepartmentsModal: React.FC<ManageDepartmentsModalProps> = ({
  isOpen,
  onClose,
  departments,
  items,
  onAddDepartment,
  onUpdateDepartment,
  onDeleteDepartment,
}) => {
  const [activeTab, setActiveTab] = useState<'list' | 'add'>('list');

  // New Department Form State
  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('ShoppingCart');
  const [selectedPaletteIndex, setSelectedPaletteIndex] = useState(0);
  const [keywordsText, setKeywordsText] = useState('');
  const [iconSearch, setIconSearch] = useState('');
  const [formError, setFormError] = useState('');

  // Editing existing department state
  const [editingDept, setEditingDept] = useState<Department | null>(null);

  // Icon picker map modal state (opened when clicking icon map or change icon)
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);
  const [iconPickerTarget, setIconPickerTarget] = useState<'new' | 'edit'>('new');

  // Delete Department Confirmation State
  const [deletingDept, setDeletingDept] = useState<Department | null>(null);
  const [reassignTargetId, setReassignTargetId] = useState<string>('');
  const [deleteItemsToo, setDeleteItemsToo] = useState(false);

  // Sort departments in ascending alphabetical order (A-Z)
  const sortedDepartments = React.useMemo(() => {
    return [...departments].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
    );
  }, [departments]);

  if (!isOpen) return null;

  // Item counts per department
  const itemCounts: Record<string, number> = {};
  items.forEach((item) => {
    itemCounts[item.departmentId] = (itemCounts[item.departmentId] || 0) + 1;
  });

  const handleStartDelete = (dept: Department) => {
    setDeletingDept(dept);
    setDeleteItemsToo(false);
    // Find first other available department for reassignment target
    const fallback = sortedDepartments.find((d) => d.id !== dept.id);
    setReassignTargetId(fallback ? fallback.id : '');
  };

  const handleConfirmDelete = () => {
    if (!deletingDept) return;
    const count = itemCounts[deletingDept.id] || 0;
    if (count > 0 && !deleteItemsToo && reassignTargetId) {
      onDeleteDepartment(deletingDept.id, reassignTargetId, false);
    } else if (count > 0 && deleteItemsToo) {
      onDeleteDepartment(deletingDept.id, undefined, true);
    } else {
      onDeleteDepartment(deletingDept.id, reassignTargetId || undefined, false);
    }
    setDeletingDept(null);
  };

  const handleStartEdit = (dept: Department) => {
    setEditingDept({ ...dept });
  };

  const handleSaveEdit = () => {
    if (!editingDept || !onUpdateDepartment) return;
    const trimmed = editingDept.name.trim();
    if (!trimmed) return;

    onUpdateDepartment({
      ...editingDept,
      name: trimmed,
    });
    setEditingDept(null);
  };

  const handleCreateDepartment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setFormError('Department name is required');
      return;
    }

    if (departments.some((d) => d.name.toLowerCase() === trimmed.toLowerCase())) {
      setFormError('A department with this name already exists');
      return;
    }

    const palette = DEPARTMENT_COLOR_PALETTES[selectedPaletteIndex] || DEPARTMENT_COLOR_PALETTES[0];
    const parsedKeywords = keywordsText
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    onAddDepartment({
      name: trimmed,
      icon: selectedIcon,
      color: palette.color,
      bgColor: palette.bgColor,
      borderColor: palette.borderColor,
      keywords: parsedKeywords,
      isCustom: true,
    });

    // Reset Form
    setName('');
    setSelectedIcon('ShoppingCart');
    setSelectedPaletteIndex(0);
    setKeywordsText('');
    setIconSearch('');
    setFormError('');
    setActiveTab('list');
  };

  const filteredIcons = AVAILABLE_DEPARTMENT_ICONS.filter(
    (icon) =>
      icon.label.toLowerCase().includes(iconSearch.toLowerCase()) ||
      icon.name.toLowerCase().includes(iconSearch.toLowerCase()) ||
      (icon.category && icon.category.toLowerCase().includes(iconSearch.toLowerCase()))
  );

  const selectedPalette = DEPARTMENT_COLOR_PALETTES[selectedPaletteIndex];

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
        <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-xs">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Manage Departments & Icons
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Assign relevant icons, customize badges, or add new categories
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 px-4 pt-2 bg-slate-50/50 dark:bg-slate-900/50 shrink-0 gap-2">
            <button
              onClick={() => {
                setActiveTab('list');
                setDeletingDept(null);
                setEditingDept(null);
              }}
              className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === 'list'
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              All Departments ({departments.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('add');
                setDeletingDept(null);
                setEditingDept(null);
              }}
              className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'add'
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Add Department</span>
            </button>
          </div>

          {/* Content Area */}
          <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
            {/* TAB 1: LIST DEPARTMENTS */}
            {activeTab === 'list' && !deletingDept && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500 pb-1">
                  <span>
                    Tap on an icon or edit button to map a different icon to any department header
                  </span>
                  <button
                    onClick={() => setActiveTab('add')}
                    className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer shrink-0 ml-2"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create New</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {sortedDepartments.map((dept) => {
                    const count = itemCounts[dept.id] || 0;
                    const isEditingThis = editingDept?.id === dept.id;

                    if (isEditingThis && editingDept) {
                      return (
                        <div
                          key={dept.id}
                          className="p-4 rounded-2xl border-2 border-emerald-500/80 bg-emerald-50/20 dark:bg-emerald-950/20 space-y-3 animate-in fade-in"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit Department Icon & Details</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditingDept(null)}
                              className="text-slate-400 hover:text-slate-600 text-xs font-medium cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Department Name
                              </label>
                              <input
                                type="text"
                                value={editingDept.name}
                                onChange={(e) =>
                                  setEditingDept({ ...editingDept, name: e.target.value })
                                }
                                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-semibold"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                                Assigned Icon
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  setIconPickerTarget('edit');
                                  setIsIconPickerOpen(true);
                                }}
                                className="w-full flex items-center justify-between px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold hover:border-emerald-500 transition-colors cursor-pointer"
                              >
                                <span className="flex items-center gap-2">
                                  <div
                                    className={`w-6 h-6 rounded-lg flex items-center justify-center border ${editingDept.bgColor} ${editingDept.color} ${editingDept.borderColor}`}
                                  >
                                    <DepartmentIcon
                                      iconName={editingDept.icon}
                                      className="w-3.5 h-3.5"
                                    />
                                  </div>
                                  <span className="text-slate-900 dark:text-white">
                                    {editingDept.icon || 'Default Icon'}
                                  </span>
                                </span>
                                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                                  <Grid className="w-3.5 h-3.5" />
                                  <span>Browse Icon Map</span>
                                </span>
                              </button>
                            </div>
                          </div>

                          {/* Quick Icon Strip for fast selection */}
                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                              Quick Pick Icon:
                            </label>
                            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                              {AVAILABLE_DEPARTMENT_ICONS.slice(0, 16).map((icon) => (
                                <button
                                  key={icon.name}
                                  type="button"
                                  onClick={() =>
                                    setEditingDept({ ...editingDept, icon: icon.name })
                                  }
                                  className={`p-2 rounded-xl border shrink-0 transition-all cursor-pointer ${
                                    editingDept.icon === icon.name
                                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                                  }`}
                                  title={icon.label}
                                >
                                  <DepartmentIcon iconName={icon.name} className="w-4 h-4" />
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={() => {
                                  setIconPickerTarget('edit');
                                  setIsIconPickerOpen(true);
                                }}
                                className="px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl shrink-0 cursor-pointer flex items-center gap-1"
                              >
                                <span>More...</span>
                              </button>
                            </div>
                          </div>

                          {/* Auto-detect Keywords (Saved Words) */}
                          <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                              Saved Auto-Categorize Words (comma separated)
                            </label>
                            <input
                              type="text"
                              value={(editingDept.keywords || []).join(', ')}
                              onChange={(e) =>
                                setEditingDept({
                                  ...editingDept,
                                  keywords: e.target.value
                                    .split(',')
                                    .map((w) => w.trim().toLowerCase())
                                    .filter(Boolean),
                                })
                              }
                              placeholder="e.g. apple, banana, berry"
                              className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                            />
                            <p className="text-[11px] text-slate-400 mt-1">
                              {editingDept.keywords?.length || 0} saved words mapped to this department.
                            </p>
                          </div>

                          {/* Save / Cancel */}
                          <div className="flex items-center justify-end gap-2 pt-2 border-t border-emerald-200/60 dark:border-emerald-900/40">
                            <button
                              type="button"
                              onClick={() => setEditingDept(null)}
                              className="px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={handleSaveEdit}
                              className="px-4 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                              <span>Save Changes</span>
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={dept.id}
                        className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-2xs group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Icon Map Pill Button (Tap to quickly change icon) */}
                          <button
                            type="button"
                            onClick={() => handleStartEdit(dept)}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${dept.bgColor} ${dept.color} ${dept.borderColor} group-hover:scale-105 transition-transform cursor-pointer shadow-2xs relative`}
                            title="Click to map a different icon"
                          >
                            <DepartmentIcon
                              iconName={dept.icon}
                              id={dept.id}
                              className="w-5 h-5"
                            />
                            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Pencil className="w-2 h-2" />
                            </div>
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-bold text-sm text-slate-900 dark:text-white break-words">
                                {dept.name}
                              </h4>
                              {dept.icon && (
                                <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                                  Icon: {dept.icon}
                                </span>
                              )}
                              {dept.isCustom && (
                                <span className="text-[10px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
                                  Custom
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 break-words mt-0.5">
                              {count === 0 ? (
                                'No items currently'
                              ) : (
                                <span className="font-semibold text-slate-700 dark:text-slate-300">
                                  {count} {count === 1 ? 'item' : 'items'} on list
                                </span>
                              )}
                              {dept.keywords && dept.keywords.length > 0 && (
                                <span className="hidden sm:inline">
                                  {' '}
                                  • Auto-detects {dept.keywords.length} keywords
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => handleStartEdit(dept)}
                            className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl transition-colors cursor-pointer"
                            title="Edit department icon and name"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleStartDelete(dept)}
                            disabled={departments.length <= 1}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                            title={
                              departments.length <= 1
                                ? 'Must have at least one department'
                                : `Delete ${dept.name}`
                            }
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* DELETE CONFIRMATION VIEW */}
            {activeTab === 'list' && deletingDept && (
              <div className="bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-4 sm:p-5 space-y-4 animate-in fade-in duration-150">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">
                      Delete "{deletingDept.name}" Department?
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {(itemCounts[deletingDept.id] || 0) > 0
                        ? `There are currently ${itemCounts[deletingDept.id]} grocery item(s) categorized under this department.`
                        : 'Are you sure you want to remove this department?'}
                    </p>
                  </div>
                </div>

                {(itemCounts[deletingDept.id] || 0) > 0 && (
                  <div className="space-y-3 bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-rose-200/80 dark:border-rose-900/50">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      What should happen to existing items?
                    </label>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="radio"
                          name="itemAction"
                          checked={!deleteItemsToo}
                          onChange={() => setDeleteItemsToo(false)}
                          className="text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>Move items to another department:</span>
                      </label>

                      {!deleteItemsToo && (
                        <select
                          value={reassignTargetId}
                          onChange={(e) => setReassignTargetId(e.target.value)}
                          className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                        >
                          {sortedDepartments
                            .filter((d) => d.id !== deletingDept.id)
                            .map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name}
                              </option>
                            ))}
                        </select>
                      )}

                      <label className="flex items-center gap-2 text-xs font-medium text-rose-600 dark:text-rose-400 cursor-pointer pt-1">
                        <input
                          type="radio"
                          name="itemAction"
                          checked={deleteItemsToo}
                          onChange={() => setDeleteItemsToo(true)}
                          className="text-rose-600 focus:ring-rose-500"
                        />
                        <span>Delete items along with department</span>
                      </label>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setDeletingDept(null)}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Department</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: ADD NEW DEPARTMENT */}
            {activeTab === 'add' && (
              <form onSubmit={handleCreateDepartment} className="space-y-4">
                {formError && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 rounded-xl text-xs text-rose-600 dark:text-rose-300 font-medium">
                    {formError}
                  </div>
                )}

                {/* Department Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Department Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setFormError('');
                    }}
                    placeholder="e.g., International Foods, Baby Care, Garden & Plants..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    required
                    autoFocus
                  />
                </div>

                {/* Color Theme Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Color Theme
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {DEPARTMENT_COLOR_PALETTES.map((palette, idx) => (
                      <button
                        key={palette.name}
                        type="button"
                        onClick={() => setSelectedPaletteIndex(idx)}
                        className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                          selectedPaletteIndex === idx
                            ? 'border-slate-900 dark:border-white ring-2 ring-emerald-500/40 bg-slate-50 dark:bg-slate-800'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                        title={palette.name}
                      >
                        <div
                          className={`w-5 h-5 rounded-full ${palette.previewClass} shadow-2xs flex items-center justify-center text-white`}
                        >
                          {selectedPaletteIndex === idx && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400 w-full text-center leading-tight break-words">
                          {palette.name.split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Icon Map Selector */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <span>Department Icon Map</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIconPickerTarget('new');
                          setIsIconPickerOpen(true);
                        }}
                        className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Grid className="w-3 h-3" />
                        <span>Full Icon Map</span>
                      </button>
                      <div className="relative w-32 sm:w-40">
                        <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={iconSearch}
                          onChange={(e) => setIconSearch(e.target.value)}
                          placeholder="Filter icon..."
                          className="w-full pl-7 pr-2 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-[11px]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5 max-h-40 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800">
                    {filteredIcons.map((icon) => (
                      <button
                        key={icon.name}
                        type="button"
                        onClick={() => setSelectedIcon(icon.name)}
                        className={`p-2 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                          selectedIcon === icon.name
                            ? 'bg-emerald-600 text-white shadow-xs scale-105'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-900'
                        }`}
                        title={`${icon.name} - ${icon.label}`}
                      >
                        <DepartmentIcon iconName={icon.name} className="w-4 h-4" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Preview */}
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    Header & Badge Preview:
                  </span>
                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-xs ${selectedPalette.bgColor} ${selectedPalette.color} ${selectedPalette.borderColor}`}
                  >
                    <DepartmentIcon iconName={selectedIcon} className="w-4 h-4" />
                    <span>{name.trim() || 'Department Name'}</span>
                  </div>
                </div>

                {/* Auto-categorization Keywords */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Auto-Detect Keywords (optional)
                  </label>
                  <input
                    type="text"
                    value={keywordsText}
                    onChange={(e) => setKeywordsText(e.target.value)}
                    placeholder="e.g. ramen, noodles, tofu, miso, soy sauce (comma separated)"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Typing any of these words in the item box will automatically assign this department.
                  </p>
                </div>

                {/* Form Buttons */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setActiveTab('list')}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!name.trim()}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Add Department</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Full Icon Picker Map Dialog */}
      <IconPickerModal
        isOpen={isIconPickerOpen}
        onClose={() => setIsIconPickerOpen(false)}
        selectedIcon={
          iconPickerTarget === 'edit' && editingDept
            ? editingDept.icon || 'ShoppingCart'
            : selectedIcon
        }
        onSelectIcon={(iconName) => {
          if (iconPickerTarget === 'edit' && editingDept) {
            setEditingDept({ ...editingDept, icon: iconName });
          } else {
            setSelectedIcon(iconName);
          }
        }}
        title="Department Icon Map"
      />
    </>
  );
};
