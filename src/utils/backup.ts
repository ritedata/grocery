import LZString from 'lz-string';
import { AppBackupData, BackupValidationResult, Department, GroceryItem, SortMode, CompletedDisplayMode, ThemeMode } from '../types';
import { DEFAULT_DEPARTMENT_LIST, DEPARTMENTS } from '../data/departments';

/**
 * Creates a complete snapshot of all grocery data, categories, keywords, and settings
 */
export function createBackupData(
  items: GroceryItem[],
  departments: Department[],
  settings?: {
    theme?: ThemeMode;
    sortMode?: SortMode;
    displayMode?: CompletedDisplayMode;
  }
): AppBackupData {
  const completedCount = items.filter((i) => i.completed).length;
  
  // Count all unique keywords across all departments
  const allKeywords = new Set<string>();
  departments.forEach((d) => {
    if (Array.isArray(d.keywords)) {
      d.keywords.forEach((k) => {
        if (typeof k === 'string' && k.trim()) {
          allKeywords.add(k.trim().toLowerCase());
        }
      });
    }
  });

  const now = new Date();

  return {
    version: 1,
    app: 'grocery-list-sync',
    exportedAt: now.toISOString(),
    metadata: {
      itemCount: items.length,
      completedCount,
      departmentCount: departments.length,
      savedWordsCount: allKeywords.size,
      clientPlatform: typeof navigator !== 'undefined' ? navigator.userAgent : 'browser',
    },
    items,
    departments,
    settings,
  };
}

/**
 * Triggers a download of the JSON backup file
 */
export function downloadBackupJSON(backupData: AppBackupData, customFileName?: string): void {
  try {
    const jsonStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const fileName = customFileName || 'Grocery-Master.json';
    
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    
    setTimeout(() => {
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    }, 100);
  } catch (error) {
    console.error('Failed to export backup file:', error);
    throw error;
  }
}

/**
 * Validates a parsed or stringified backup payload
 */
export function validateBackupData(input: unknown): BackupValidationResult {
  try {
    let parsed: any = input;
    if (typeof input === 'string') {
      parsed = JSON.parse(input.trim());
    }

    if (!parsed || typeof parsed !== 'object') {
      return {
        isValid: false,
        error: 'Invalid file format: Backup content must be a JSON object.',
      };
    }

    // Check items
    if (!Array.isArray(parsed.items)) {
      return {
        isValid: false,
        error: 'Invalid backup: "items" list is missing or corrupted.',
      };
    }

    // Verify items integrity
    const validItems: GroceryItem[] = [];
    for (let i = 0; i < parsed.items.length; i++) {
      const item = parsed.items[i];
      if (item && typeof item === 'object' && typeof item.name === 'string') {
        validItems.push({
          id: typeof item.id === 'string' ? item.id : `item-restored-${Date.now()}-${i}`,
          name: String(item.name).trim(),
          quantity: typeof item.quantity === 'number' && item.quantity > 0 ? item.quantity : 1,
          unit: typeof item.unit === 'string' ? item.unit : 'pcs',
          departmentId: typeof item.departmentId === 'string' ? item.departmentId : 'other',
          completed: Boolean(item.completed),
          priority: Boolean(item.priority),
          note: typeof item.note === 'string' ? item.note : undefined,
          aisle: typeof item.aisle === 'string' ? item.aisle : undefined,
          createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
          updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : Date.now(),
        });
      }
    }

    // Verify departments integrity
    let validDepartments: Department[] = [];
    if (Array.isArray(parsed.departments) && parsed.departments.length > 0) {
      validDepartments = parsed.departments.map((d: any, index: number) => ({
        id: typeof d.id === 'string' ? d.id : `dept-restored-${index}`,
        name: typeof d.name === 'string' ? d.name : `Category ${index + 1}`,
        icon: typeof d.icon === 'string' ? d.icon : 'Tag',
        color: typeof d.color === 'string' ? d.color : 'text-slate-700 dark:text-slate-300',
        bgColor: typeof d.bgColor === 'string' ? d.bgColor : 'bg-slate-50 dark:bg-slate-800',
        borderColor: typeof d.borderColor === 'string' ? d.borderColor : 'border-slate-200 dark:border-slate-700',
        sortOrder: typeof d.sortOrder === 'number' ? d.sortOrder : index + 1,
        keywords: Array.isArray(d.keywords)
          ? d.keywords.filter((k: any) => typeof k === 'string').map((k: string) => k.trim().toLowerCase())
          : [],
        isCustom: Boolean(d.isCustom),
      }));
    }

    // Calculate unique keywords count
    const allKeywords = new Set<string>();
    validDepartments.forEach((d) => {
      d.keywords.forEach((k) => allKeywords.add(k));
    });

    const completedCount = validItems.filter((i) => i.completed).length;
    const activeCount = validItems.length - completedCount;

    const sanitizedBackup: AppBackupData = {
      version: 1,
      app: 'grocery-list-sync',
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
      metadata: {
        itemCount: validItems.length,
        completedCount,
        departmentCount: validDepartments.length,
        savedWordsCount: allKeywords.size,
      },
      items: validItems,
      departments: validDepartments,
      settings: parsed.settings,
    };

    return {
      isValid: true,
      data: sanitizedBackup,
      stats: {
        itemCount: validItems.length,
        completedCount,
        activeCount,
        departmentCount: validDepartments.length,
        savedWordsCount: allKeywords.size,
        exportedDate: sanitizedBackup.exportedAt,
      },
    };
  } catch (err: any) {
    return {
      isValid: false,
      error: `Failed to parse backup data: ${err?.message || 'Invalid JSON format'}`,
    };
  }
}

/**
 * Intelligent Merge: combines incoming items & categories with current state
 */
export function mergeBackupData(
  currentItems: GroceryItem[],
  currentDepartments: Department[],
  importedData: AppBackupData
): { items: GroceryItem[]; departments: Department[] } {
  // 1. Merge Departments
  const deptMap = new Map<string, Department>();
  currentDepartments.forEach((d) => deptMap.set(d.id, { ...d, keywords: [...d.keywords] }));

  importedData.departments.forEach((importedDept) => {
    if (deptMap.has(importedDept.id)) {
      const existing = deptMap.get(importedDept.id)!;
      // Merge keywords safely without duplicates
      const mergedKw = Array.from(
        new Set([
          ...(existing.keywords || []).map((k) => k.toLowerCase().trim()),
          ...(importedDept.keywords || []).map((k) => k.toLowerCase().trim()),
        ])
      ).filter(Boolean);

      deptMap.set(importedDept.id, {
        ...existing,
        name: importedDept.name || existing.name,
        icon: importedDept.icon || existing.icon,
        keywords: mergedKw,
      });
    } else {
      deptMap.set(importedDept.id, { ...importedDept });
    }
  });

  const mergedDepartments = Array.from(deptMap.values()).sort((a, b) => a.sortOrder - b.sortOrder);

  // 2. Merge Items (match by ID or exact same name & department)
  const itemMap = new Map<string, GroceryItem>();
  // Index existing items by ID
  currentItems.forEach((item) => {
    itemMap.set(item.id, { ...item });
  });

  importedData.items.forEach((importedItem) => {
    if (itemMap.has(importedItem.id)) {
      // If already exists by ID, take the more recently updated one
      const existing = itemMap.get(importedItem.id)!;
      if (importedItem.updatedAt >= existing.updatedAt) {
        itemMap.set(importedItem.id, { ...importedItem });
      }
    } else {
      // Check if there's an item with identical name & department
      const matchByName = currentItems.find(
        (ci) =>
          ci.name.trim().toLowerCase() === importedItem.name.trim().toLowerCase() &&
          ci.departmentId === importedItem.departmentId
      );

      if (matchByName) {
        // If matched by name, update notes/quantity if incoming has more info
        itemMap.set(matchByName.id, {
          ...matchByName,
          quantity: Math.max(matchByName.quantity, importedItem.quantity),
          unit: importedItem.unit || matchByName.unit,
          note: importedItem.note || matchByName.note,
          aisle: importedItem.aisle || matchByName.aisle,
          priority: matchByName.priority || importedItem.priority,
          completed: matchByName.completed && importedItem.completed,
          updatedAt: Math.max(matchByName.updatedAt, importedItem.updatedAt),
        });
      } else {
        // Brand new item
        itemMap.set(importedItem.id, { ...importedItem });
      }
    }
  });

  const mergedItems = Array.from(itemMap.values());

  return {
    items: mergedItems,
    departments: mergedDepartments,
  };
}

/**
 * Compact URL safe encoding for instant multi-device sync link / QR code
 * Uses optimized payload representation + LZ compression for high data density
 */
export function encodeSyncPayload(data: AppBackupData): string {
  try {
    if (!data) return '';
    const itemsList = Array.isArray(data.items) ? data.items : [];
    const deptsList = Array.isArray(data.departments) ? data.departments : [];

    // Only encode custom departments or custom keywords diff to prevent storing 10,000+ default chars in QR code
    const compactDepartments = deptsList.map((d) => {
      if (!d) return null;
      const defaultDept = DEPARTMENTS[d.id as keyof typeof DEPARTMENTS];
      if (!defaultDept || d.isCustom) {
        // Full custom department definition
        return {
          id: d.id,
          name: d.name,
          icon: d.icon,
          color: d.color,
          bg: d.bgColor,
          bc: d.borderColor,
          so: d.sortOrder,
          kw: d.keywords || [],
          c: 1,
        };
      }
      // Built-in department: only save if modified (e.g. name changed or new custom keywords added)
      const defaultKeywords = new Set(defaultDept.keywords || []);
      const customAddedKw = (d.keywords || []).filter((k) => !defaultKeywords.has(k));
      return {
        id: d.id,
        name: d.name !== defaultDept.name ? d.name : undefined,
        so: d.sortOrder !== defaultDept.sortOrder ? d.sortOrder : undefined,
        kw: customAddedKw.length > 0 ? customAddedKw : undefined,
      };
    }).filter(Boolean);

    const minified = {
      v: 2,
      t: Date.now(),
      i: itemsList.map((item) => [
        item.id,
        item.name,
        item.quantity || 1,
        item.unit || 'pcs',
        item.departmentId || 'other',
        item.completed ? 1 : 0,
        item.priority ? 1 : 0,
        item.aisle || '',
        item.note || '',
        item.createdAt || Date.now(),
        item.updatedAt || Date.now(),
      ]),
      d: compactDepartments,
      s: data.settings || {},
    };

    const jsonStr = JSON.stringify(minified);
    const compressed = LZString.compressToEncodedURIComponent(jsonStr);
    return compressed || '';
  } catch (e) {
    console.error('Failed to encode sync payload with LZ compression', e);
    // Fallback
    try {
      const jsonStr = JSON.stringify(data);
      return LZString.compressToEncodedURIComponent(jsonStr) || '';
    } catch {
      return '';
    }
  }
}

/**
 * Decode compact sync payload from URL hash / QR code
 */
export function decodeSyncPayload(encodedStr: string): AppBackupData | null {
  if (!encodedStr || !encodedStr.trim()) return null;

  try {
    // 1. Try LZString decompression
    let jsonStr = LZString.decompressFromEncodedURIComponent(encodedStr);
    
    // 2. If not LZ-encoded, fallback to legacy base64
    if (!jsonStr) {
      try {
        jsonStr = decodeURIComponent(
          Array.prototype.map
            .call(atob(encodedStr), (c: string) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
      } catch {
        jsonStr = null;
      }
    }

    if (!jsonStr) return null;

    const parsed = JSON.parse(jsonStr);

    // If format v2 (compact LZ format)
    if (parsed.v === 2 && Array.isArray(parsed.i) && Array.isArray(parsed.d)) {
      const items: GroceryItem[] = parsed.i.map((row: any[]) => ({
        id: String(row[0]),
        name: String(row[1]),
        quantity: Number(row[2]) || 1,
        unit: String(row[3]) || 'pcs',
        departmentId: String(row[4]) || 'other',
        completed: Boolean(row[5]),
        priority: Boolean(row[6]),
        aisle: row[7] ? String(row[7]) : undefined,
        note: row[8] ? String(row[8]) : undefined,
        createdAt: Number(row[9]) || Date.now(),
        updatedAt: Number(row[10]) || Date.now(),
      }));

      // Reconstruct departments using default list base
      const deptMap = new Map<string, Department>();
      DEFAULT_DEPARTMENT_LIST.forEach((d) => deptMap.set(d.id, { ...d, keywords: [...d.keywords] }));

      parsed.d.forEach((entry: any) => {
        if (!entry || !entry.id) return;
        if (entry.c) {
          // Full custom department
          deptMap.set(entry.id, {
            id: entry.id,
            name: entry.name || 'Custom Category',
            icon: entry.icon || 'Tag',
            color: entry.color || 'text-slate-700 dark:text-slate-300',
            bgColor: entry.bg || 'bg-slate-50 dark:bg-slate-800',
            borderColor: entry.bc || 'border-slate-200 dark:border-slate-700',
            sortOrder: typeof entry.so === 'number' ? entry.so : 99,
            keywords: Array.isArray(entry.kw) ? entry.kw : [],
            isCustom: true,
          });
        } else if (deptMap.has(entry.id)) {
          // Override default department fields
          const existing = deptMap.get(entry.id)!;
          const mergedKeywords = Array.from(
            new Set([...existing.keywords, ...(Array.isArray(entry.kw) ? entry.kw : [])])
          );
          deptMap.set(entry.id, {
            ...existing,
            name: entry.name || existing.name,
            sortOrder: typeof entry.so === 'number' ? entry.so : existing.sortOrder,
            keywords: mergedKeywords,
          });
        }
      });

      const departments = Array.from(deptMap.values()).sort((a, b) => a.sortOrder - b.sortOrder);
      return createBackupData(items, departments, parsed.s);
    }

    // If format v1
    if (parsed.v === 1 && Array.isArray(parsed.i) && Array.isArray(parsed.d)) {
      const items: GroceryItem[] = parsed.i.map((row: any[]) => ({
        id: String(row[0]),
        name: String(row[1]),
        quantity: Number(row[2]) || 1,
        unit: String(row[3]) || 'pcs',
        departmentId: String(row[4]) || 'other',
        completed: Boolean(row[5]),
        priority: Boolean(row[6]),
        aisle: row[7] ? String(row[7]) : undefined,
        note: row[8] ? String(row[8]) : undefined,
        createdAt: Number(row[9]) || Date.now(),
        updatedAt: Number(row[10]) || Date.now(),
      }));

      const departments: Department[] = parsed.d.map((row: any[]) => ({
        id: String(row[0]),
        name: String(row[1]),
        icon: String(row[2]),
        color: String(row[3]),
        bgColor: String(row[4]),
        borderColor: String(row[5]),
        sortOrder: Number(row[6]) || 1,
        keywords: Array.isArray(row[7]) ? row[7] : [],
        isCustom: Boolean(row[8]),
      }));

      return createBackupData(items, departments, parsed.s);
    }

    // If standard AppBackupData format
    const validated = validateBackupData(parsed);
    if (validated.isValid && validated.data) {
      return validated.data;
    }

    return null;
  } catch (err) {
    console.error('Failed to decode sync payload:', err);
    return null;
  }
}

/**
 * Generates full sync link pointing to current location with encoded hash
 */
export function generateSyncUrl(backupData: AppBackupData): string {
  const encoded = encodeSyncPayload(backupData);
  const baseUrl = window.location.origin + window.location.pathname;
  return `${baseUrl}#sync=${encoded}`;
}

