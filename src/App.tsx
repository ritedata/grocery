import React, { useState, useEffect, useMemo } from 'react';
import {
  loadItemsFromStorage,
  saveItemsToStorage,
  loadSortFromStorage,
  saveSortToStorage,
  loadDisplayModeFromStorage,
  saveDisplayModeToStorage,
  loadDepartmentsFromStorage,
  saveDepartmentsToStorage,
  loadThemeFromStorage,
  saveThemeToStorage,
} from './utils/storage';
import { filterAndSortItems } from './utils/sorting';
import { decodeSyncPayload, mergeBackupData } from './utils/backup';
import { DEFAULT_DEPARTMENT_LIST } from './data/departments';
import { AppBackupData, CompletedDisplayMode, Department, DepartmentId, GroceryItem, SortMode, ThemeMode } from './types';
import { Header } from './components/Header';
import { AddItemModal } from './components/AddItemModal';
import { FilterAndSortBar } from './components/FilterAndSortBar';
import { GroceryItemCard } from './components/GroceryItemCard';
import { DepartmentGroupView } from './components/DepartmentGroupView';
import { ShoppingStoreMode } from './components/ShoppingStoreMode';
import { EditItemModal } from './components/EditItemModal';
import { ShareListModal } from './components/ShareListModal';
import { SyncBackupModal } from './components/SyncBackupModal';
import { ManageDepartmentsModal } from './components/ManageDepartmentsModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { ConfirmTagActionModal } from './components/ConfirmTagActionModal';
import { ShoppingBag, SearchX, Plus } from 'lucide-react';

export default function App() {
  // Primary State
  const [items, setItems] = useState<GroceryItem[]>(() => loadItemsFromStorage());
  const [departments, setDepartments] = useState<Department[]>(() => loadDepartmentsFromStorage());
  const [sortMode, setSortMode] = useState<SortMode>(() => loadSortFromStorage());
  const [displayMode, setDisplayMode] = useState<CompletedDisplayMode>(() =>
    loadDisplayModeFromStorage()
  );
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemeFromStorage());

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentId | 'all'>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');

  // Synchronize Theme with Document Element, Body, and Storage
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', '#020617');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', '#f8fafc');
    }
    saveThemeToStorage(theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Modals State
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isStoreModeOpen, setIsStoreModeOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSyncBackupOpen, setIsSyncBackupOpen] = useState(false);
  const [isManageDepartmentsOpen, setIsManageDepartmentsOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GroceryItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<GroceryItem | null>(null);
  const [confirmTagAction, setConfirmTagAction] = useState<'tag-all' | 'untag-all' | null>(null);
  const [incomingSyncData, setIncomingSyncData] = useState<AppBackupData | null>(null);

  // Automatic multi-device sync detection via URL Hash (#sync=...)
  useEffect(() => {
    const checkSyncPayloadInUrl = () => {
      try {
        const hash = window.location.hash;
        if (hash && hash.startsWith('#sync=')) {
          const encoded = hash.replace('#sync=', '');
          const decoded = decodeSyncPayload(encoded);
          if (decoded) {
            setIncomingSyncData(decoded);
            setIsSyncBackupOpen(true);
            // Clean URL hash without reloading page
            window.history.replaceState(null, '', window.location.pathname);
          }
        }
      } catch (err) {
        console.error('Failed to parse sync hash', err);
      }
    };

    checkSyncPayloadInUrl();
    window.addEventListener('hashchange', checkSyncPayloadInUrl);
    return () => window.removeEventListener('hashchange', checkSyncPayloadInUrl);
  }, []);

  // One-time migration: populate empty store location on existing cards with 'Mercadona'
  useEffect(() => {
    const MIGRATION_KEY = 'grocery_migrated_mercadona_v1';
    try {
      if (!localStorage.getItem(MIGRATION_KEY)) {
        setItems((prevItems) => {
          let modified = false;
          const updated = prevItems.map((item) => {
            if (!item.aisle || !item.aisle.trim()) {
              modified = true;
              return { ...item, aisle: 'Mercadona', updatedAt: Date.now() };
            }
            return item;
          });
          if (modified) {
            saveItemsToStorage(updated);
          }
          localStorage.setItem(MIGRATION_KEY, 'true');
          return modified ? updated : prevItems;
        });
      }
    } catch (e) {
      console.error('Failed to run one-time Mercadona migration', e);
    }
  }, []);

  // Sync to Local Storage
  useEffect(() => {
    saveItemsToStorage(items);
  }, [items]);

  useEffect(() => {
    saveDepartmentsToStorage(departments);
  }, [departments]);

  useEffect(() => {
    saveSortToStorage(sortMode);
  }, [sortMode]);

  useEffect(() => {
    saveDisplayModeToStorage(displayMode);
  }, [displayMode]);

  // Fast department dictionary
  const departmentsMap = useMemo(() => {
    const map: Record<string, Department> = {};
    departments.forEach((d) => {
      map[d.id] = d;
    });
    return map;
  }, [departments]);

  // Derived filtered items
  const filteredItems = useMemo(() => {
    return filterAndSortItems(items, {
      searchQuery,
      departmentFilter: selectedDepartment,
      locationFilter: selectedLocation,
      statusFilter,
      sortMode,
      displayMode,
      departmentsMap,
    });
  }, [items, searchQuery, selectedDepartment, selectedLocation, statusFilter, sortMode, displayMode, departmentsMap]);

  // Action Handlers for Items
  const handleAddItem = (
    newItemData: Omit<GroceryItem, 'id' | 'createdAt' | 'updatedAt' | 'completed'>
  ) => {
    const newItem: GroceryItem = {
      ...newItemData,
      id: 'item-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      completed: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setItems((prev) => [newItem, ...prev]);
  };

  const handleToggleComplete = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed, updatedAt: Date.now() } : item
      )
    );
  };

  const handleUpdateQuantity = (id: string, newQuantity: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity, updatedAt: Date.now() } : item
      )
    );
  };

  const handleTogglePriority = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, priority: !item.priority, updatedAt: Date.now() } : item
      )
    );
  };

  const handleSaveEditItem = (updatedItem: GroceryItem) => {
    setItems((prev) => prev.map((item) => (item.id === updatedItem.id ? updatedItem : item)));
  };

  const handleRequestDeleteItem = (idOrItem: string | GroceryItem) => {
    if (typeof idOrItem === 'string') {
      const item = items.find((i) => i.id === idOrItem);
      if (item) {
        setDeletingItem(item);
      }
    } else if (idOrItem) {
      setDeletingItem(idOrItem);
    }
  };

  const handleConfirmDeleteItem = (item: GroceryItem) => {
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    setDeletingItem(null);
  };

  const handleClearCompleted = () => {
    setItems((prev) => prev.filter((item) => !item.completed));
  };

  const handleRequestTagAll = () => {
    if (items.length === 0) return;
    setConfirmTagAction('tag-all');
  };

  const handleRequestUntagAll = () => {
    if (items.length === 0) return;
    setConfirmTagAction('untag-all');
  };

  const handleTagAll = () => {
    handleRequestTagAll();
  };

  const handleUntagAll = () => {
    handleRequestUntagAll();
  };

  const handleExecuteTagAction = () => {
    if (confirmTagAction === 'tag-all') {
      setItems((prev) =>
        prev.map((item) => ({
          ...item,
          completed: true,
          updatedAt: Date.now(),
        }))
      );
    } else if (confirmTagAction === 'untag-all') {
      setItems((prev) =>
        prev.map((item) => ({
          ...item,
          completed: false,
          updatedAt: Date.now(),
        }))
      );
    }
    setConfirmTagAction(null);
  };

  const handleCompleteTagging = (itemIds: string[]) => {
    const idSet = new Set(itemIds);
    setItems((prev) =>
      prev.map((item) =>
        idSet.has(item.id) ? { ...item, completed: true, updatedAt: Date.now() } : item
      )
    );
  };

  const handleUncheckAll = () => {
    handleRequestUntagAll();
  };

  // Action Handlers for Departments (Add / Delete)
  const handleAddDepartment = (newDeptData: Omit<Department, 'id' | 'sortOrder'>) => {
    const newId = 'dept-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);
    const maxOrder = departments.reduce((max, d) => Math.max(max, d.sortOrder), 0);
    const newDept: Department = {
      ...newDeptData,
      id: newId,
      sortOrder: maxOrder + 1,
    };
    setDepartments((prev) => [...prev, newDept]);
  };

  const handleUpdateDepartment = (updatedDept: Department) => {
    setDepartments((prev) =>
      prev.map((d) => (d.id === updatedDept.id ? updatedDept : d))
    );
  };

  const handleDeleteDepartment = (
    deptId: string,
    reassignToDeptId?: string,
    deleteAssociatedItems?: boolean
  ) => {
    // 1. Remove department from state
    setDepartments((prev) => prev.filter((d) => d.id !== deptId));

    // 2. Handle items associated with this department
    if (deleteAssociatedItems) {
      setItems((prev) => prev.filter((item) => item.departmentId !== deptId));
    } else if (reassignToDeptId) {
      setItems((prev) =>
        prev.map((item) =>
          item.departmentId === deptId
            ? { ...item, departmentId: reassignToDeptId, updatedAt: Date.now() }
            : item
        )
      );
    } else {
      const remaining = departments.filter((d) => d.id !== deptId);
      const fallbackId = remaining[0]?.id || 'other';
      setItems((prev) =>
        prev.map((item) =>
          item.departmentId === deptId
            ? { ...item, departmentId: fallbackId, updatedAt: Date.now() }
            : item
        )
      );
    }

    // Reset filter if currently active on deleted department
    if (selectedDepartment === deptId) {
      setSelectedDepartment('all');
    }
  };

  const handleImportBackupData = (data: AppBackupData, mode: 'merge' | 'replace') => {
    if (mode === 'replace') {
      setItems(data.items);
      setDepartments(data.departments);
      if (data.settings) {
        if (data.settings.theme) setTheme(data.settings.theme);
        if (data.settings.sortMode) setSortMode(data.settings.sortMode);
        if (data.settings.displayMode) setDisplayMode(data.settings.displayMode);
      }
    } else {
      const merged = mergeBackupData(items, departments, data);
      setItems(merged.items);
      setDepartments(merged.departments);
    }
  };

  const completedCount = items.filter((i) => i.completed).length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased pb-16">
      {/* App Header */}
      <Header
        totalCount={items.length}
        completedCount={completedCount}
        theme={theme}
        onSetTheme={setTheme}
        onToggleTheme={handleToggleTheme}
        onOpenStoreMode={() => setIsStoreModeOpen(true)}
        onOpenAddItem={() => setIsAddItemOpen(true)}
        onOpenShare={() => setIsShareOpen(true)}
        onOpenSyncBackup={() => setIsSyncBackupOpen(true)}
        onOpenManageDepartments={() => setIsManageDepartmentsOpen(true)}
        onTagAll={handleTagAll}
        onUntagAll={handleUntagAll}
        onClearCompleted={handleClearCompleted}
        onUncheckAll={handleUncheckAll}
      />

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6">
        {/* Filters and Sorting Controls */}
        <FilterAndSortBar
          items={items}
          departments={departments}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedDepartment={selectedDepartment}
          onSelectDepartment={setSelectedDepartment}
          selectedLocation={selectedLocation}
          onSelectLocation={setSelectedLocation}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          sortMode={sortMode}
          onSortModeChange={setSortMode}
          displayMode={displayMode}
          onDisplayModeChange={setDisplayMode}
          onOpenManageDepartments={() => setIsManageDepartmentsOpen(true)}
          onTagAll={handleTagAll}
          onUntagAll={handleUntagAll}
        />

        {/* Grocery Items View */}
        {filteredItems.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-12 text-center my-6 shadow-2xs">
            {searchQuery || selectedDepartment !== 'all' || selectedLocation !== 'all' || statusFilter !== 'all' ? (
              <div className="max-w-sm mx-auto space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                  <SearchX className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  No matching grocery items
                </h3>
                <p className="text-xs text-slate-500">
                  Try adjusting your search query, store location, department filter, or completion status.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDepartment('all');
                    setSelectedLocation('all');
                    setStatusFilter('all');
                  }}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="max-w-sm mx-auto space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                    Your shopping list is empty
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Add grocery items via Options → Add Item to start building your shopping list!
                  </p>
                </div>
                <div className="flex items-center justify-center pt-2">
                  <button
                    onClick={() => setIsAddItemOpen(true)}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Item</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : sortMode === 'department' && selectedDepartment === 'all' ? (
          /* Department Supermarket Route Grouped View */
          <DepartmentGroupView
            items={filteredItems}
            departments={departments}
            onToggleComplete={handleToggleComplete}
            onUpdateQuantity={handleUpdateQuantity}
            onTogglePriority={handleTogglePriority}
            onEdit={(item) => setEditingItem(item)}
            onDelete={handleRequestDeleteItem}
          />
        ) : (
          /* Flat List View (for alphabetical, priority, status, quantity or single department filter) */
          <div className="space-y-2">
            {filteredItems.map((item) => (
              <GroceryItemCard
                key={item.id}
                item={item}
                departments={departments}
                onToggleComplete={handleToggleComplete}
                onUpdateQuantity={handleUpdateQuantity}
                onTogglePriority={handleTogglePriority}
                onEdit={(item) => setEditingItem(item)}
                onDelete={handleRequestDeleteItem}
              />
            ))}
          </div>
        )}
      </main>

      {/* In-Store Focus Shopping Mode */}
      <ShoppingStoreMode
        isOpen={isStoreModeOpen}
        onClose={() => setIsStoreModeOpen(false)}
        items={items}
        departments={departments}
        onToggleComplete={handleToggleComplete}
        onCompleteTagging={handleCompleteTagging}
        onTagAll={handleTagAll}
        onUntagAll={handleUntagAll}
        onUncheckAll={handleUncheckAll}
      />

      {/* Edit Item Modal */}
      <EditItemModal
        item={editingItem}
        departments={departments}
        isOpen={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        onSave={handleSaveEditItem}
        onDelete={handleRequestDeleteItem}
      />

      {/* Share/Export List Modal */}
      <ShareListModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        items={items}
        departments={departments}
        onOpenSyncBackup={() => setIsSyncBackupOpen(true)}
      />

      {/* Multi-Device Sync & Backup Modal */}
      <SyncBackupModal
        isOpen={isSyncBackupOpen}
        onClose={() => setIsSyncBackupOpen(false)}
        items={items}
        departments={departments}
        theme={theme}
        sortMode={sortMode}
        displayMode={displayMode}
        onImportData={handleImportBackupData}
        incomingSyncData={incomingSyncData}
        onClearIncomingSync={() => setIncomingSyncData(null)}
      />

      {/* Manage / Add / Delete Departments Modal */}
      <ManageDepartmentsModal
        isOpen={isManageDepartmentsOpen}
        onClose={() => setIsManageDepartmentsOpen(false)}
        departments={departments}
        items={items}
        onAddDepartment={handleAddDepartment}
        onUpdateDepartment={handleUpdateDepartment}
        onDeleteDepartment={handleDeleteDepartment}
      />

      {/* Add Item Modal (Relocated into Options dropdown) */}
      <AddItemModal
        isOpen={isAddItemOpen}
        onClose={() => setIsAddItemOpen(false)}
        departments={departments}
        onAddItem={handleAddItem}
      />

      {/* Delete Item Confirmation Popup */}
      <ConfirmDeleteModal
        isOpen={Boolean(deletingItem)}
        item={deletingItem}
        departments={departments}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDeleteItem}
      />

      {/* Tag All / Untag All Confirmation Popup */}
      <ConfirmTagActionModal
        isOpen={Boolean(confirmTagAction)}
        action={confirmTagAction}
        itemsCount={items.length}
        onClose={() => setConfirmTagAction(null)}
        onConfirm={handleExecuteTagAction}
      />
    </div>
  );
}
