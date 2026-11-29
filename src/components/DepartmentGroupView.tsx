import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Department, GroceryItem } from '../types';
import { DepartmentIcon } from './DepartmentIcon';
import { GroceryItemCard } from './GroceryItemCard';

interface DepartmentGroupViewProps {
  items: GroceryItem[];
  departments: Department[];
  onToggleComplete: (id: string) => void;
  onUpdateQuantity: (id: string, newQuantity: number) => void;
  onTogglePriority: (id: string) => void;
  onEdit: (item: GroceryItem) => void;
  onDelete: (item: GroceryItem) => void;
}

export const DepartmentGroupView: React.FC<DepartmentGroupViewProps> = ({
  items,
  departments,
  onToggleComplete,
  onUpdateQuantity,
  onTogglePriority,
  onEdit,
  onDelete,
}) => {
  // Map for fast lookup
  const deptMap: Record<string, Department> = {};
  departments.forEach((d) => {
    deptMap[d.id] = d;
  });

  // Group items by department
  const grouped: Record<string, GroceryItem[]> = {};
  items.forEach((item) => {
    if (!grouped[item.departmentId]) {
      grouped[item.departmentId] = [];
    }
    grouped[item.departmentId].push(item);
  });

  // Sort items inside each department in ascending alphabetical order
  Object.keys(grouped).forEach((deptId) => {
    grouped[deptId].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    });
  });

  // Sort department keys in ascending alphabetical order (A-Z)
  const sortedDepartmentIds = Object.keys(grouped).sort((a, b) => {
    const nameA = deptMap[a]?.name ?? a;
    const nameB = deptMap[b]?.name ?? b;
    return nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
  });

  // Collapsed state per department
  const [collapsedDepts, setCollapsedDepts] = useState<Record<string, boolean>>({});

  const toggleCollapse = (id: string) => {
    setCollapsedDepts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (sortedDepartmentIds.length === 0) {
    return null;
  }

  return (
    <div className="space-y-5">
      {sortedDepartmentIds.map((deptId) => {
        const dept = deptMap[deptId] || {
          id: deptId,
          name: deptId.charAt(0).toUpperCase() + deptId.slice(1),
          icon: 'Tag',
          color: 'text-slate-700 dark:text-slate-400',
          bgColor: 'bg-slate-50 dark:bg-slate-900',
          borderColor: 'border-slate-200 dark:border-slate-800',
          sortOrder: 99,
        };
        const deptItems = grouped[deptId];
        const activeCount = deptItems.filter((i) => !i.completed).length;
        const isCollapsed = collapsedDepts[deptId] || false;

        return (
          <div
            key={deptId}
            className="bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-3 sm:p-4 shadow-2xs"
          >
            {/* Department Header Banner */}
            <div
              onClick={() => toggleCollapse(deptId)}
              className="flex items-center justify-between cursor-pointer py-1.5 px-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors mb-2"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${dept.bgColor} ${dept.color} ${dept.borderColor} border`}
                >
                  <DepartmentIcon iconName={dept.icon} id={dept.id} className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                    {dept.name}
                    <span className="text-xs font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                      {deptItems.length} {deptItems.length === 1 ? 'item' : 'items'}
                    </span>
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {activeCount < deptItems.length && (
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium hidden sm:inline">
                    {deptItems.length - activeCount}/{deptItems.length} done
                  </span>
                )}
                <button className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                  {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Department Items List */}
            {!isCollapsed && (
              <div className="space-y-2 mt-2">
                {deptItems.map((item) => (
                  <GroceryItemCard
                    key={item.id}
                    item={item}
                    departments={departments}
                    onToggleComplete={onToggleComplete}
                    onUpdateQuantity={onUpdateQuantity}
                    onTogglePriority={onTogglePriority}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
