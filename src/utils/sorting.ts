import { DEPARTMENTS } from '../data/departments';
import { CompletedDisplayMode, Department, DepartmentId, GroceryItem, SortMode } from '../types';

export interface FilterOptions {
  searchQuery: string;
  departmentFilter: DepartmentId | 'all';
  locationFilter?: string;
  statusFilter: 'all' | 'active' | 'completed';
  sortMode: SortMode;
  displayMode: CompletedDisplayMode;
  departmentsMap?: Record<string, Department>;
}

export function filterAndSortItems(items: GroceryItem[], options: FilterOptions): GroceryItem[] {
  const {
    searchQuery,
    departmentFilter,
    locationFilter,
    statusFilter,
    sortMode,
    displayMode,
    departmentsMap = DEPARTMENTS,
  } = options;

  let result = [...items];

  // 1. Search Query Filter
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    result = result.filter((item) => {
      const nameMatch = item.name.toLowerCase().includes(q);
      const noteMatch = item.note ? item.note.toLowerCase().includes(q) : false;
      const aisleMatch = item.aisle ? item.aisle.toLowerCase().includes(q) : false;
      const dept = departmentsMap[item.departmentId];
      const deptMatch = dept ? dept.name.toLowerCase().includes(q) : false;
      return nameMatch || noteMatch || aisleMatch || deptMatch;
    });
  }

  // 2. Department Category Filter
  if (departmentFilter !== 'all') {
    result = result.filter((item) => item.departmentId === departmentFilter);
  }

  // 3. Store Location Filter
  if (locationFilter && locationFilter !== 'all') {
    if (locationFilter === '__unassigned__') {
      result = result.filter((item) => !item.aisle || !item.aisle.trim());
    } else {
      const normalizedTarget = locationFilter.trim().toLowerCase();
      result = result.filter(
        (item) => item.aisle && item.aisle.trim().toLowerCase() === normalizedTarget
      );
    }
  }

  // 4. Status Filter (All / Active / Completed)
  if (statusFilter === 'active') {
    result = result.filter((item) => !item.completed);
  } else if (statusFilter === 'completed') {
    result = result.filter((item) => item.completed);
  }

  // 5. Hide Completed Mode
  if (displayMode === 'hide' && statusFilter === 'all') {
    result = result.filter((item) => !item.completed);
  }

  // 5. Sorting
  result.sort((a, b) => {
    // If displayMode === 'bottom', put completed items at bottom first
    if (displayMode === 'bottom' && a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    switch (sortMode) {
      case 'department': {
        const nameA = departmentsMap[a.departmentId]?.name ?? a.departmentId;
        const nameB = departmentsMap[b.departmentId]?.name ?? b.departmentId;
        const deptComp = nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
        if (deptComp !== 0) return deptComp;
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
      }
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      case 'status':
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.name.localeCompare(b.name);
      case 'quantity-desc':
        return b.quantity - a.quantity;
      case 'date-newest':
        return b.createdAt - a.createdAt;
      case 'priority':
        if (a.priority !== b.priority) return a.priority ? -1 : 1;
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  return result;
}
