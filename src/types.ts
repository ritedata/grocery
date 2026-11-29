export type DepartmentId = string;

export interface Department {
  id: DepartmentId;
  name: string;
  icon: string; // Lucide icon name
  color: string; // Tailwind color class for badges/accents
  bgColor: string;
  borderColor: string;
  sortOrder: number; // Order in supermarket aisle
  keywords: string[]; // For auto-categorization
  isCustom?: boolean;
}

export type UnitType =
  | 'pcs'
  | 'kg'
  | 'g'
  | 'lb'
  | 'oz'
  | 'L'
  | 'ml'
  | 'pack'
  | 'can'
  | 'bottle'
  | 'box'
  | 'bag'
  | 'bunch'
  | 'carton'
  | 'jar'
  | 'unit';

export interface GroceryItem {
  id: string;
  name: string;
  quantity: number;
  unit: UnitType | string;
  departmentId: DepartmentId;
  completed: boolean;
  priority?: boolean;
  note?: string;
  aisle?: string; // Optional Store Location (e.g. "Produce Front", "Shelf B3", "Bakery Endcap")
  createdAt: number;
  updatedAt: number;
}

export type SortMode =
  | 'department'
  | 'name-asc'
  | 'name-desc'
  | 'status'
  | 'quantity-desc'
  | 'date-newest'
  | 'priority';

export type CompletedDisplayMode = 'dim' | 'hide' | 'bottom';

export type ThemeMode = 'dark' | 'light';

export interface QuickPreset {
  name: string;
  departmentId: DepartmentId;
  defaultUnit: UnitType;
  defaultQuantity: number;
}

export interface AppBackupData {
  version: 1;
  app: 'grocery-list-sync';
  exportedAt: string;
  metadata: {
    itemCount: number;
    completedCount: number;
    departmentCount: number;
    savedWordsCount: number;
    clientPlatform?: string;
  };
  items: GroceryItem[];
  departments: Department[];
  settings?: {
    theme?: ThemeMode;
    sortMode?: SortMode;
    displayMode?: CompletedDisplayMode;
  };
}

export interface BackupValidationResult {
  isValid: boolean;
  error?: string;
  data?: AppBackupData;
  stats?: {
    itemCount: number;
    completedCount: number;
    activeCount: number;
    departmentCount: number;
    savedWordsCount: number;
    exportedDate: string;
  };
}
