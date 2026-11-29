import { DEFAULT_DEPARTMENT_LIST } from '../data/departments';
import { CompletedDisplayMode, Department, GroceryItem, SortMode, ThemeMode } from '../types';

const STORAGE_KEY_ITEMS = 'grocery_app_items_v1';
const STORAGE_KEY_DEPARTMENTS = 'grocery_app_departments_v1';
const STORAGE_KEY_SORT = 'grocery_app_sort_v1';
const STORAGE_KEY_DISPLAY_MODE = 'grocery_app_display_v1';
const STORAGE_KEY_THEME = 'grocery_app_theme_v1';

export const INITIAL_ITEMS: GroceryItem[] = [
  {
    id: 'item-1',
    name: 'Honeycrisp Apples',
    quantity: 6,
    unit: 'pcs',
    departmentId: 'produce',
    completed: false,
    priority: true,
    aisle: 'Produce Front Island',
    note: 'Crispy & sweet ones',
    createdAt: Date.now() - 3600000 * 4,
    updatedAt: Date.now() - 3600000 * 4,
  },
  {
    id: 'item-2',
    name: 'Organic Hass Avocados',
    quantity: 3,
    unit: 'pcs',
    departmentId: 'produce',
    completed: false,
    aisle: 'Produce Center Shelf',
    note: 'Slightly soft for guacamole',
    createdAt: Date.now() - 3600000 * 3.5,
    updatedAt: Date.now() - 3600000 * 3.5,
  },
  {
    id: 'item-3',
    name: 'Whole Wheat Sourdough Bread',
    quantity: 1,
    unit: 'pcs',
    departmentId: 'bakery',
    completed: true,
    aisle: 'Bakery Wall',
    createdAt: Date.now() - 3600000 * 3,
    updatedAt: Date.now() - 3600000 * 1,
  },
  {
    id: 'item-4',
    name: 'Whole Milk',
    quantity: 2,
    unit: 'carton',
    departmentId: 'dairy',
    completed: false,
    priority: true,
    aisle: 'Dairy Wall Cooler',
    note: 'Organic 3.25%',
    createdAt: Date.now() - 3600000 * 2.5,
    updatedAt: Date.now() - 3600000 * 2.5,
  },
  {
    id: 'item-5',
    name: 'Free-Range Eggs',
    quantity: 1,
    unit: 'box',
    departmentId: 'dairy',
    completed: false,
    aisle: 'Dairy Cooler 2',
    note: '12-count carton',
    createdAt: Date.now() - 3600000 * 2.2,
    updatedAt: Date.now() - 3600000 * 2.2,
  },
  {
    id: 'item-6',
    name: 'Boneless Chicken Breast',
    quantity: 1.5,
    unit: 'kg',
    departmentId: 'meat',
    completed: false,
    aisle: 'Butcher Counter',
    createdAt: Date.now() - 3600000 * 2,
    updatedAt: Date.now() - 3600000 * 2,
  },
  {
    id: 'item-7',
    name: 'Extra Virgin Olive Oil',
    quantity: 1,
    unit: 'bottle',
    departmentId: 'spices',
    completed: false,
    aisle: 'Oils & Condiments Section',
    note: 'First cold pressed 750ml',
    createdAt: Date.now() - 3600000 * 1.5,
    updatedAt: Date.now() - 3600000 * 1.5,
  },
  {
    id: 'item-8',
    name: 'Paper Towels 6-pack',
    quantity: 1,
    unit: 'pack',
    departmentId: 'household',
    completed: true,
    aisle: 'Household Paper Section',
    createdAt: Date.now() - 3600000 * 1,
    updatedAt: Date.now() - 3600000 * 0.5,
  },
];

const STORAGE_KEY_MIGRATED_MERCADONA = 'grocery_migrated_mercadona_v1';

export function loadItemsFromStorage(): GroceryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ITEMS);
    let items: GroceryItem[] = INITIAL_ITEMS;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        items = parsed;
      }
    }

    // One-time migration: populate empty location fields on existing cards with 'Mercadona'
    const alreadyMigrated = localStorage.getItem(STORAGE_KEY_MIGRATED_MERCADONA);
    if (!alreadyMigrated) {
      let changed = false;
      items = items.map((item) => {
        if (!item.aisle || !item.aisle.trim()) {
          changed = true;
          return {
            ...item,
            aisle: 'Mercadona',
            updatedAt: Date.now(),
          };
        }
        return item;
      });

      if (changed) {
        saveItemsToStorage(items);
      }
      localStorage.setItem(STORAGE_KEY_MIGRATED_MERCADONA, 'true');
    }

    return items;
  } catch (e) {
    console.error('Failed to load grocery items from storage', e);
    return INITIAL_ITEMS;
  }
}

export function saveItemsToStorage(items: GroceryItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(items));
  } catch (e) {
    console.error('Failed to save items to storage', e);
  }
}

export function loadSortFromStorage(): SortMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SORT);
    if (raw) return raw as SortMode;
  } catch (e) {
    // fallback
  }
  return 'department';
}

export function saveSortToStorage(mode: SortMode): void {
  try {
    localStorage.setItem(STORAGE_KEY_SORT, mode);
  } catch (e) {
    // fallback
  }
}

export function loadDisplayModeFromStorage(): CompletedDisplayMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DISPLAY_MODE);
    if (raw) return raw as CompletedDisplayMode;
  } catch (e) {
    // fallback
  }
  return 'dim';
}

export function saveDisplayModeToStorage(mode: CompletedDisplayMode): void {
  try {
    localStorage.setItem(STORAGE_KEY_DISPLAY_MODE, mode);
  } catch (e) {
    // fallback
  }
}

export function loadDepartmentsFromStorage(): Department[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DEPARTMENTS);
    if (!raw) return DEFAULT_DEPARTMENT_LIST;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_DEPARTMENT_LIST;
  } catch (e) {
    console.error('Failed to load departments from storage', e);
    return DEFAULT_DEPARTMENT_LIST;
  }
}

export function saveDepartmentsToStorage(departments: Department[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_DEPARTMENTS, JSON.stringify(departments));
  } catch (e) {
    console.error('Failed to save departments to storage', e);
  }
}

export function loadThemeFromStorage(): ThemeMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_THEME);
    if (raw === 'light' || raw === 'dark') {
      return raw;
    }
  } catch (e) {
    // fallback
  }
  return 'dark';
}

export function saveThemeToStorage(theme: ThemeMode): void {
  try {
    localStorage.setItem(STORAGE_KEY_THEME, theme);
  } catch (e) {
    // fallback
  }
}

