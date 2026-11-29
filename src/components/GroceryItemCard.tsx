import React from 'react';
import { Check, Star, Trash2, Edit3, Plus, Minus, StickyNote, MapPin } from 'lucide-react';
import { DEPARTMENTS } from '../data/departments';
import { Department, GroceryItem } from '../types';
import { DepartmentIcon } from './DepartmentIcon';

interface GroceryItemCardProps {
  item: GroceryItem;
  departments?: Department[];
  onToggleComplete: (id: string) => void;
  onUpdateQuantity: (id: string, newQuantity: number) => void;
  onTogglePriority: (id: string) => void;
  onEdit: (item: GroceryItem) => void;
  onDelete: (item: GroceryItem) => void;
}

export const GroceryItemCard: React.FC<GroceryItemCardProps> = ({
  item,
  departments,
  onToggleComplete,
  onUpdateQuantity,
  onTogglePriority,
  onEdit,
  onDelete,
}) => {
  const customDept = departments?.find((d) => d.id === item.departmentId);
  const fallbackDept = DEPARTMENTS[item.departmentId] || DEPARTMENTS.other;
  const department = customDept || fallbackDept || {
    id: item.departmentId,
    name: item.departmentId,
    icon: 'Tag',
    color: 'text-slate-700 dark:text-slate-300',
    bgColor: 'bg-slate-50 dark:bg-slate-900',
    borderColor: 'border-slate-200 dark:border-slate-800',
    sortOrder: 99,
  };

  return (
    <div
      className={`group relative flex items-start sm:items-center justify-between gap-3 p-3 sm:p-3.5 bg-white dark:bg-slate-900 border rounded-2xl transition-all duration-200 ${
        item.completed
          ? 'bg-slate-50/80 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800/80 opacity-70'
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs hover:shadow-xs'
      }`}
    >
      {/* Left Column: Checkbox, Name, Department, Aisle & Note */}
      <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
        {/* Custom Touch-Friendly Checkbox */}
        <button
          onClick={() => onToggleComplete(item.id)}
          className={`w-6 h-6 sm:w-6.5 sm:h-6.5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer mt-0.5 sm:mt-0 ${
            item.completed
              ? 'bg-emerald-600 border-emerald-600 text-white'
              : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500 bg-white dark:bg-slate-800'
          }`}
          title={item.completed ? 'Mark as needed' : 'Mark as completed'}
        >
          {item.completed && <Check className="w-4 h-4 stroke-[3]" />}
        </button>

        {/* Name & Metadata */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`font-semibold text-sm sm:text-base leading-tight transition-colors ${
                item.completed
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {item.name}
            </span>

            {/* Priority Badge */}
            {item.priority && (
              <button
                onClick={() => onTogglePriority(item.id)}
                className="text-amber-500 hover:text-amber-600 transition-colors cursor-pointer"
                title="High Priority"
              >
                <Star className="w-4 h-4 fill-amber-400 text-amber-500 inline" />
              </button>
            )}
          </div>

          {/* Department Tag, Aisle Location & Note */}
          <div className="flex items-center gap-2 mt-1 flex-wrap text-xs">
            {/* Department Tag */}
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold text-[11px] border ${department.bgColor} ${department.color} ${department.borderColor}`}
            >
              <DepartmentIcon iconName={department.icon} id={department.id} className="w-3 h-3" />
              <span>{department.name.split('&')[0]}</span>
            </span>

            {/* Store Location Badge */}
            {item.aisle && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold text-[11px] bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60"
                title={`Store Location: ${item.aisle}`}
              >
                <MapPin className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="break-words">{item.aisle}</span>
              </span>
            )}

            {/* Note Display */}
            {item.note && (
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 text-xs italic bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                <StickyNote className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="break-words">{item.note}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Quantity Adjuster & Actions */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Quantity Badge & Increment/Decrement */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800/90 rounded-xl px-1.5 py-1 border border-slate-200 dark:border-slate-700/60">
          <button
            onClick={() => onUpdateQuantity(item.id, Math.max(0.5, item.quantity - (item.quantity > 1 ? 1 : 0.5)))}
            className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            title="Decrease Quantity"
          >
            <Minus className="w-3 h-3 stroke-[2.5]" />
          </button>

          <span className="px-2 font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200 min-w-[3rem] text-center">
            {item.quantity} <span className="text-[11px] font-medium text-slate-500">{item.unit}</span>
          </span>

          <button
            onClick={() => onUpdateQuantity(item.id, item.quantity + (item.quantity < 1 ? 0.5 : 1))}
            className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            title="Increase Quantity"
          >
            <Plus className="w-3 h-3 stroke-[2.5]" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(item)}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Edit item details"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(item);
            }}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
            title="Delete item (requests confirmation)"
            aria-label={`Delete ${item.name}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
