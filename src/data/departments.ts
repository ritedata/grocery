import { Department, DepartmentId, QuickPreset, UnitType } from '../types';

export const DEPARTMENTS: Record<DepartmentId, Department> = {
  produce: {
    id: 'produce',
    name: 'Produce & Fresh',
    icon: 'Apple',
    color: 'text-emerald-700 dark:text-emerald-400',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/40',
    borderColor: 'border-emerald-200 dark:border-emerald-800',
    sortOrder: 1,
    keywords: [
      'apple', 'apples', 'banana', 'bananas', 'berry', 'berries', 'orange', 'oranges',
      'lemon', 'lemons', 'lime', 'limes', 'avocado', 'avocados', 'tomato', 'tomatoes',
      'potato', 'potatoes', 'onion', 'onions', 'garlic', 'spinach', 'lettuce', 'kale',
      'carrot', 'carrots', 'cucumber', 'cucumbers', 'pepper', 'peppers', 'broccoli',
      'mushroom', 'mushrooms', 'grape', 'grapes', 'strawberry', 'strawberries', 'blueberry',
      'herb', 'herbs', 'cilantro', 'parsley', 'basil', 'celery', 'squash', 'zucchini',
      'ginger', 'watermelon', 'mango', 'peach', 'plum'
    ],
  },
  bakery: {
    id: 'bakery',
    name: 'Bakery & Bread',
    icon: 'Croissant',
    color: 'text-amber-700 dark:text-amber-400',
    bgColor: 'bg-amber-50 dark:bg-amber-950/40',
    borderColor: 'border-amber-200 dark:border-amber-800',
    sortOrder: 2,
    keywords: [
      'bread', 'sourdough', 'bagel', 'bagels', 'croissant', 'croissants', 'bun', 'buns',
      'baguette', 'roll', 'rolls', 'muffin', 'muffins', 'cake', 'pastry', 'pastries',
      'tortilla', 'tortillas', 'pita', 'brioche', 'toast', 'donut', 'donuts'
    ],
  },
  meat: {
    id: 'meat',
    name: 'Meat & Seafood',
    icon: 'Drumstick',
    color: 'text-rose-700 dark:text-rose-400',
    bgColor: 'bg-rose-50 dark:bg-rose-950/40',
    borderColor: 'border-rose-200 dark:border-rose-800',
    sortOrder: 3,
    keywords: [
      'chicken', 'beef', 'steak', 'pork', 'bacon', 'sausage', 'sausages', 'turkey',
      'ground beef', 'salmon', 'tuna', 'shrimp', 'fish', 'meat', 'ham', 'lamb',
      'cod', 'tilapia', 'crab', 'lobster', 'patties', 'ribs', 'wings'
    ],
  },
  dairy: {
    id: 'dairy',
    name: 'Dairy, Cheese & Eggs',
    icon: 'Milk',
    color: 'text-blue-700 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-950/40',
    borderColor: 'border-blue-200 dark:border-blue-800',
    sortOrder: 4,
    keywords: [
      'milk', 'egg', 'eggs', 'cheese', 'cheddar', 'mozzarella', 'butter', 'yogurt',
      'cream', 'sour cream', 'cottage cheese', 'margarine', 'parmesan', 'heavy cream',
      'cream cheese', 'oat milk', 'almond milk', 'ghee'
    ],
  },
  pantry: {
    id: 'pantry',
    name: 'Pantry & Dry Goods',
    icon: 'Package',
    color: 'text-orange-700 dark:text-orange-400',
    bgColor: 'bg-orange-50 dark:bg-orange-950/40',
    borderColor: 'border-orange-200 dark:border-orange-800',
    sortOrder: 5,
    keywords: [
      'rice', 'pasta', 'spaghetti', 'noodle', 'noodles', 'flour', 'sugar', 'cereal',
      'oats', 'oatmeal', 'beans', 'canned tomatoes', 'soup', 'broth', 'tuna can',
      'peanut butter', 'jam', 'jelly', 'honey', 'maple syrup', 'quinoa', 'couscous',
      'chickpeas', 'lentils', 'syrup', 'baking powder', 'yeast'
    ],
  },
  spices: {
    id: 'spices',
    name: 'Spices, Oils & Sauces',
    icon: 'CookingPot',
    color: 'text-yellow-800 dark:text-yellow-400',
    bgColor: 'bg-yellow-50 dark:bg-yellow-950/40',
    borderColor: 'border-yellow-200 dark:border-yellow-800',
    sortOrder: 6,
    keywords: [
      'salt', 'pepper', 'olive oil', 'vegetable oil', 'oil', 'vinegar', 'soy sauce',
      'ketchup', 'mustard', 'mayo', 'mayonnaise', 'hot sauce', 'pasta sauce', 'salsa',
      'cinnamon', 'oregano', 'paprika', 'cumin', 'curry', 'garlic powder', 'dressing',
      'marinade', 'vanilla'
    ],
  },
  snacks: {
    id: 'snacks',
    name: 'Snacks & Sweets',
    icon: 'Cookie',
    color: 'text-purple-700 dark:text-purple-400',
    bgColor: 'bg-purple-50 dark:bg-purple-950/40',
    borderColor: 'border-purple-200 dark:border-purple-800',
    sortOrder: 7,
    keywords: [
      'chips', 'potato chips', 'popcorn', 'nuts', 'almonds', 'peanuts', 'crackers',
      'cookie', 'cookies', 'chocolate', 'candy', 'gummies', 'pretzels', 'granola bar',
      'protein bar', 'dried fruit', 'trail mix', 'snack'
    ],
  },
  frozen: {
    id: 'frozen',
    name: 'Frozen Foods',
    icon: 'Snowflake',
    color: 'text-cyan-700 dark:text-cyan-400',
    bgColor: 'bg-cyan-50 dark:bg-cyan-950/40',
    borderColor: 'border-cyan-200 dark:border-cyan-800',
    sortOrder: 8,
    keywords: [
      'ice cream', 'frozen pizza', 'frozen veggies', 'frozen berries', 'fries',
      'waffles', 'frozen meal', 'frozen chicken', 'ice', 'popsicles', 'frozen fruit',
      'dumplings', 'frozen spinach'
    ],
  },
  beverages: {
    id: 'beverages',
    name: 'Beverages & Drinks',
    icon: 'CupSoda',
    color: 'text-teal-700 dark:text-teal-400',
    bgColor: 'bg-teal-50 dark:bg-teal-950/40',
    borderColor: 'border-teal-200 dark:border-teal-800',
    sortOrder: 9,
    keywords: [
      'water', 'sparkling water', 'soda', 'coke', 'pepsi', 'juice', 'orange juice',
      'coffee', 'tea', 'green tea', 'beer', 'wine', 'energy drink', 'kombucha',
      'lemonade', 'seltzer', 'cold brew', 'seltzer'
    ],
  },
  household: {
    id: 'household',
    name: 'Household & Cleaning',
    icon: 'Sparkles',
    color: 'text-indigo-700 dark:text-indigo-400',
    bgColor: 'bg-indigo-50 dark:bg-indigo-950/40',
    borderColor: 'border-indigo-200 dark:border-indigo-800',
    sortOrder: 10,
    keywords: [
      'paper towels', 'toilet paper', 'trash bags', 'dish soap', 'detergent',
      'laundry detergent', 'sponges', 'bleach', 'cleaner', 'disinfectant wipes',
      'tin foil', 'aluminum foil', 'ziploc bags', 'plastic wrap', 'tissues'
    ],
  },
  personal: {
    id: 'personal',
    name: 'Personal Care & Health',
    icon: 'HeartHandshake',
    color: 'text-pink-700 dark:text-pink-400',
    bgColor: 'bg-pink-50 dark:bg-pink-950/40',
    borderColor: 'border-pink-200 dark:border-pink-800',
    sortOrder: 11,
    keywords: [
      'shampoo', 'conditioner', 'soap', 'body wash', 'toothpaste', 'toothbrush',
      'deodorant', 'lotion', 'sunscreen', 'vitamins', 'bandages', 'razors',
      'shaving cream', 'floss', 'cotton swabs'
    ],
  },
  pets: {
    id: 'pets',
    name: 'Pet Care',
    icon: 'Dog',
    color: 'text-stone-700 dark:text-stone-400',
    bgColor: 'bg-stone-100 dark:bg-stone-900',
    borderColor: 'border-stone-300 dark:border-stone-800',
    sortOrder: 12,
    keywords: [
      'dog food', 'cat food', 'cat litter', 'pet treats', 'dog treats', 'cat treats',
      'dog toys', 'pet shampoo'
    ],
  },
  other: {
    id: 'other',
    name: 'Other Items',
    icon: 'Tag',
    color: 'text-slate-700 dark:text-slate-400',
    bgColor: 'bg-slate-50 dark:bg-slate-900',
    borderColor: 'border-slate-200 dark:border-slate-800',
    sortOrder: 13,
    keywords: [],
  },
};

export const UNIT_OPTIONS: { value: UnitType; label: string; category: string }[] = [
  { value: 'pcs', label: 'pcs (pieces)', category: 'Count' },
  { value: 'unit', label: 'unit / item', category: 'Count' },
  { value: 'pack', label: 'pack / pkg', category: 'Count' },
  { value: 'can', label: 'can(s)', category: 'Container' },
  { value: 'bottle', label: 'bottle(s)', category: 'Container' },
  { value: 'box', label: 'box(es)', category: 'Container' },
  { value: 'bag', label: 'bag(s)', category: 'Container' },
  { value: 'carton', label: 'carton(s)', category: 'Container' },
  { value: 'jar', label: 'jar(s)', category: 'Container' },
  { value: 'bunch', label: 'bunch(es)', category: 'Fresh' },
  { value: 'kg', label: 'kg (kilograms)', category: 'Weight' },
  { value: 'g', label: 'g (grams)', category: 'Weight' },
  { value: 'lb', label: 'lbs (pounds)', category: 'Weight' },
  { value: 'oz', label: 'oz (ounces)', category: 'Weight' },
  { value: 'L', label: 'L (liters)', category: 'Volume' },
  { value: 'ml', label: 'ml (milliliters)', category: 'Volume' },
];

export const POPULAR_PRESETS: QuickPreset[] = [
  { name: 'Organic Bananas', departmentId: 'produce', defaultUnit: 'bunch', defaultQuantity: 1 },
  { name: 'Avocados', departmentId: 'produce', defaultUnit: 'pcs', defaultQuantity: 3 },
  { name: 'Roma Tomatoes', departmentId: 'produce', defaultUnit: 'kg', defaultQuantity: 0.5 },
  { name: 'Baby Spinach', departmentId: 'produce', defaultUnit: 'bag', defaultQuantity: 1 },
  { name: 'Whole Milk 1L', departmentId: 'dairy', defaultUnit: 'carton', defaultQuantity: 1 },
  { name: 'Large Eggs 12-ct', departmentId: 'dairy', defaultUnit: 'box', defaultQuantity: 1 },
  { name: 'Unsalted Butter', departmentId: 'dairy', defaultUnit: 'pack', defaultQuantity: 1 },
  { name: 'Greek Yogurt', departmentId: 'dairy', defaultUnit: 'tub' as UnitType, defaultQuantity: 2 },
  { name: 'Sourdough Bread', departmentId: 'bakery', defaultUnit: 'pcs', defaultQuantity: 1 },
  { name: 'Whole Wheat Bagels', departmentId: 'bakery', defaultUnit: 'pack', defaultQuantity: 1 },
  { name: 'Chicken Breast', departmentId: 'meat', defaultUnit: 'kg', defaultQuantity: 1 },
  { name: 'Ground Beef 80/20', departmentId: 'meat', defaultUnit: 'lb', defaultQuantity: 1.5 },
  { name: 'Fresh Salmon Fillet', departmentId: 'meat', defaultUnit: 'g', defaultQuantity: 500 },
  { name: 'Jasmine Rice 5lb', departmentId: 'pantry', defaultUnit: 'bag', defaultQuantity: 1 },
  { name: 'Extra Virgin Olive Oil', departmentId: 'spices', defaultUnit: 'bottle', defaultQuantity: 1 },
  { name: 'Sea Salt', departmentId: 'spices', defaultUnit: 'container' as UnitType, defaultQuantity: 1 },
  { name: 'Sparkling Water 12-pk', departmentId: 'beverages', defaultUnit: 'box', defaultQuantity: 1 },
  { name: 'Cold Brew Coffee', departmentId: 'beverages', defaultUnit: 'bottle', defaultQuantity: 1 },
  { name: 'Dark Chocolate 70%', departmentId: 'snacks', defaultUnit: 'pcs', defaultQuantity: 2 },
  { name: 'Tortilla Chips', departmentId: 'snacks', defaultUnit: 'bag', defaultQuantity: 1 },
  { name: 'Frozen Veggie Mix', departmentId: 'frozen', defaultUnit: 'bag', defaultQuantity: 2 },
  { name: 'Paper Towels 6-roll', departmentId: 'household', defaultUnit: 'pack', defaultQuantity: 1 },
  { name: 'Dish Soap 24oz', departmentId: 'household', defaultUnit: 'bottle', defaultQuantity: 1 },
];

export const DEFAULT_DEPARTMENTS: Record<string, Department> = DEPARTMENTS;

export const DEFAULT_DEPARTMENT_LIST: Department[] = Object.values(DEPARTMENTS);

/**
 * Automatically infers department from item name keyword matching
 */
export function guessDepartment(
  name: string,
  departments?: Department[] | Record<string, Department>
): DepartmentId {
  const clean = name.toLowerCase().trim();
  if (!clean) return 'other';

  const deptsList: Department[] = departments
    ? Array.isArray(departments)
      ? departments
      : Object.values(departments)
    : Object.values(DEPARTMENTS);

  for (const dep of deptsList) {
    if (dep.keywords && dep.keywords.some((kw) => clean.includes(kw.toLowerCase()))) {
      return dep.id;
    }
  }

  // Also check if the item name contains the department name itself (e.g. "bakery", "pet", "frozen")
  for (const dep of deptsList) {
    const deptNameParts = dep.name.toLowerCase().split(/[\s&,/]+/);
    if (deptNameParts.some((part) => part.length > 3 && clean.includes(part))) {
      return dep.id;
    }
  }

  // Fallback to first available department or 'other'
  if (deptsList.some((d) => d.id === 'other')) return 'other';
  return deptsList[0]?.id || 'other';
}
