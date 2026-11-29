import React from 'react';
import {
  Apple,
  Carrot,
  Salad,
  Citrus,
  Wheat,
  Croissant,
  Sandwich,
  Cake,
  Drumstick,
  Fish,
  Beef,
  Milk,
  Egg,
  Package,
  Box,
  CookingPot,
  Flame,
  Cookie,
  Candy,
  Popcorn,
  Snowflake,
  IceCream,
  CupSoda,
  Coffee,
  Wine,
  Beer,
  GlassWater,
  Sparkles,
  Sparkle,
  Brush,
  Trash2,
  HeartHandshake,
  Pill,
  Smile,
  Dog,
  Cat,
  Tag,
  ShoppingBag,
  ShoppingCart,
  Store,
  Layers,
  Bookmark,
  Gift,
  Baby,
  Flower2,
  Wrench,
  Dumbbell,
  BookOpen,
  Utensils,
  Soup,
  Pizza,
  Ham,
  Nut,
  Grape,
  Cherry,
  Banana,
  Sun,
  ShieldAlert,
  FlameKindling,
  Shirt,
  Scissors,
  PartyPopper,
  Glasses,
  Zap,
  Leaf,
  Bean,
} from 'lucide-react';
import { DepartmentId } from '../types';

export const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Apple,
  Carrot,
  Salad,
  Citrus,
  Wheat,
  Croissant,
  Sandwich,
  Cake,
  Drumstick,
  Fish,
  Beef,
  Milk,
  Egg,
  Package,
  Box,
  CookingPot,
  Flame,
  Cookie,
  Candy,
  Popcorn,
  Snowflake,
  IceCream,
  CupSoda,
  Coffee,
  Wine,
  Beer,
  GlassWater,
  Sparkles,
  Sparkle,
  Brush,
  Trash2,
  HeartHandshake,
  Pill,
  Smile,
  Dog,
  Cat,
  Tag,
  ShoppingBag,
  ShoppingCart,
  Store,
  Layers,
  Bookmark,
  Gift,
  Baby,
  Flower2,
  Wrench,
  Dumbbell,
  BookOpen,
  Utensils,
  Soup,
  Pizza,
  Ham,
  Nut,
  Grape,
  Cherry,
  Banana,
  Sun,
  ShieldAlert,
  FlameKindling,
  Shirt,
  Scissors,
  PartyPopper,
  Glasses,
  Zap,
  Leaf,
  Bean,
};

export const AVAILABLE_DEPARTMENT_ICONS = [
  { name: 'Apple', label: 'Fresh Produce / Fruit', category: 'Fresh & Produce' },
  { name: 'Carrot', label: 'Vegetables & Roots', category: 'Fresh & Produce' },
  { name: 'Salad', label: 'Salad & Greens', category: 'Fresh & Produce' },
  { name: 'Citrus', label: 'Citrus & Fruits', category: 'Fresh & Produce' },
  { name: 'Grape', label: 'Grapes & Berries', category: 'Fresh & Produce' },
  { name: 'Cherry', label: 'Cherries & Orchard', category: 'Fresh & Produce' },
  { name: 'Banana', label: 'Bananas & Tropical', category: 'Fresh & Produce' },
  { name: 'Leaf', label: 'Organic & Herbs', category: 'Fresh & Produce' },
  { name: 'Croissant', label: 'Fresh Bakery & Breads', category: 'Bakery & Deli' },
  { name: 'Sandwich', label: 'Deli & Prepared Foods', category: 'Bakery & Deli' },
  { name: 'Cake', label: 'Cakes & Pastries', category: 'Bakery & Deli' },
  { name: 'Pizza', label: 'Pizza & Hot Bar', category: 'Bakery & Deli' },
  { name: 'Drumstick', label: 'Poultry & Chicken', category: 'Meat & Seafood' },
  { name: 'Beef', label: 'Beef & Steak', category: 'Meat & Seafood' },
  { name: 'Ham', label: 'Pork & Deli Meats', category: 'Meat & Seafood' },
  { name: 'Fish', label: 'Fish & Seafood', category: 'Meat & Seafood' },
  { name: 'Milk', label: 'Milk & Dairy', category: 'Dairy & Eggs' },
  { name: 'Egg', label: 'Eggs & Butter', category: 'Dairy & Eggs' },
  { name: 'Package', label: 'Pantry Staples', category: 'Pantry & Dry Goods' },
  { name: 'Wheat', label: 'Grains, Flour & Pasta', category: 'Pantry & Dry Goods' },
  { name: 'CookingPot', label: 'Soups, Sauces & Oils', category: 'Pantry & Dry Goods' },
  { name: 'Soup', label: 'Canned Soups & Meals', category: 'Pantry & Dry Goods' },
  { name: 'Bean', label: 'Beans & Legumes', category: 'Pantry & Dry Goods' },
  { name: 'Nut', label: 'Nuts & Dried Fruit', category: 'Snacks & Sweets' },
  { name: 'Cookie', label: 'Cookies & Crackers', category: 'Snacks & Sweets' },
  { name: 'Candy', label: 'Chocolates & Candies', category: 'Snacks & Sweets' },
  { name: 'Popcorn', label: 'Chips & Popcorn', category: 'Snacks & Sweets' },
  { name: 'Snowflake', label: 'Frozen Foods', category: 'Frozen' },
  { name: 'IceCream', label: 'Ice Cream & Desserts', category: 'Frozen' },
  { name: 'CupSoda', label: 'Soft Drinks & Juice', category: 'Beverages' },
  { name: 'Coffee', label: 'Coffee & Espresso', category: 'Beverages' },
  { name: 'Wine', label: 'Wine & Spirits', category: 'Beverages' },
  { name: 'Beer', label: 'Beer & Cider', category: 'Beverages' },
  { name: 'GlassWater', label: 'Bottled Water', category: 'Beverages' },
  { name: 'Sparkles', label: 'Cleaning & Detergents', category: 'Household & Home' },
  { name: 'Trash2', label: 'Trash & Paper Goods', category: 'Household & Home' },
  { name: 'HeartHandshake', label: 'Personal Care & Hygiene', category: 'Health & Beauty' },
  { name: 'Pill', label: 'Pharmacy & Vitamins', category: 'Health & Beauty' },
  { name: 'Smile', label: 'Baby & Kids Care', category: 'Baby & Kids' },
  { name: 'Baby', label: 'Diapers & Infant', category: 'Baby & Kids' },
  { name: 'Dog', label: 'Dogs & Pets', category: 'Pet Supplies' },
  { name: 'Cat', label: 'Cats & Small Pets', category: 'Pet Supplies' },
  { name: 'Flower2', label: 'Floral & Plants', category: 'Garden & Misc' },
  { name: 'Wrench', label: 'Hardware & Tools', category: 'Garden & Misc' },
  { name: 'PartyPopper', label: 'Party & Seasonal', category: 'Specialty' },
  { name: 'Shirt', label: 'Apparel & Laundry', category: 'Household & Home' },
  { name: 'Utensils', label: 'Kitchen & Tableware', category: 'Household & Home' },
  { name: 'Store', label: 'Store Essentials', category: 'General' },
  { name: 'ShoppingCart', label: 'General Grocery', category: 'General' },
  { name: 'Tag', label: 'Special / Other', category: 'General' },
];

export const DEPARTMENT_COLOR_PALETTES = [
  {
    name: 'Emerald Green',
    color: 'text-emerald-700 dark:text-emerald-400',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/40',
    borderColor: 'border-emerald-200 dark:border-emerald-800',
    previewClass: 'bg-emerald-500',
  },
  {
    name: 'Amber Orange',
    color: 'text-amber-700 dark:text-amber-400',
    bgColor: 'bg-amber-50 dark:bg-amber-950/40',
    borderColor: 'border-amber-200 dark:border-amber-800',
    previewClass: 'bg-amber-500',
  },
  {
    name: 'Rose Red',
    color: 'text-rose-700 dark:text-rose-400',
    bgColor: 'bg-rose-50 dark:bg-rose-950/40',
    borderColor: 'border-rose-200 dark:border-rose-800',
    previewClass: 'bg-rose-500',
  },
  {
    name: 'Sky Blue',
    color: 'text-blue-700 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-950/40',
    borderColor: 'border-blue-200 dark:border-blue-800',
    previewClass: 'bg-blue-500',
  },
  {
    name: 'Warm Orange',
    color: 'text-orange-700 dark:text-orange-400',
    bgColor: 'bg-orange-50 dark:bg-orange-950/40',
    borderColor: 'border-orange-200 dark:border-orange-800',
    previewClass: 'bg-orange-500',
  },
  {
    name: 'Golden Yellow',
    color: 'text-yellow-800 dark:text-yellow-400',
    bgColor: 'bg-yellow-50 dark:bg-yellow-950/40',
    borderColor: 'border-yellow-200 dark:border-yellow-800',
    previewClass: 'bg-yellow-500',
  },
  {
    name: 'Purple Violet',
    color: 'text-purple-700 dark:text-purple-400',
    bgColor: 'bg-purple-50 dark:bg-purple-950/40',
    borderColor: 'border-purple-200 dark:border-purple-800',
    previewClass: 'bg-purple-500',
  },
  {
    name: 'Cyan Ice',
    color: 'text-cyan-700 dark:text-cyan-400',
    bgColor: 'bg-cyan-50 dark:bg-cyan-950/40',
    borderColor: 'border-cyan-200 dark:border-cyan-800',
    previewClass: 'bg-cyan-500',
  },
  {
    name: 'Teal Mint',
    color: 'text-teal-700 dark:text-teal-400',
    bgColor: 'bg-teal-50 dark:bg-teal-950/40',
    borderColor: 'border-teal-200 dark:border-teal-800',
    previewClass: 'bg-teal-500',
  },
  {
    name: 'Indigo Blue',
    color: 'text-indigo-700 dark:text-indigo-400',
    bgColor: 'bg-indigo-50 dark:bg-indigo-950/40',
    borderColor: 'border-indigo-200 dark:border-indigo-800',
    previewClass: 'bg-indigo-500',
  },
  {
    name: 'Pink Berry',
    color: 'text-pink-700 dark:text-pink-400',
    bgColor: 'bg-pink-50 dark:bg-pink-950/40',
    borderColor: 'border-pink-200 dark:border-pink-800',
    previewClass: 'bg-pink-500',
  },
  {
    name: 'Stone Gray',
    color: 'text-stone-700 dark:text-stone-400',
    bgColor: 'bg-stone-100 dark:bg-stone-900',
    borderColor: 'border-stone-300 dark:border-stone-800',
    previewClass: 'bg-stone-500',
  },
  {
    name: 'Slate Neutral',
    color: 'text-slate-700 dark:text-slate-400',
    bgColor: 'bg-slate-50 dark:bg-slate-900',
    borderColor: 'border-slate-200 dark:border-slate-800',
    previewClass: 'bg-slate-500',
  },
];

interface DepartmentIconProps {
  id?: DepartmentId | string;
  iconName?: string;
  className?: string;
}

export const DepartmentIcon: React.FC<DepartmentIconProps> = ({
  id,
  iconName,
  className = 'w-5 h-5',
}) => {
  // If iconName is passed directly, try it
  if (iconName && ICON_MAP[iconName]) {
    const Component = ICON_MAP[iconName];
    return <Component className={className} />;
  }

  // If id matches an icon in ICON_MAP
  if (id && ICON_MAP[id]) {
    const Component = ICON_MAP[id];
    return <Component className={className} />;
  }

  // Department ID fallback lookup
  switch (id) {
    case 'produce':
      return <Apple className={className} />;
    case 'bakery':
      return <Croissant className={className} />;
    case 'meat':
      return <Drumstick className={className} />;
    case 'dairy':
      return <Milk className={className} />;
    case 'pantry':
      return <Package className={className} />;
    case 'snacks':
      return <Cookie className={className} />;
    case 'frozen':
      return <Snowflake className={className} />;
    case 'beverages':
      return <CupSoda className={className} />;
    case 'household':
      return <Sparkles className={className} />;
    case 'personal':
      return <HeartHandshake className={className} />;
    case 'pets':
      return <Dog className={className} />;
    case 'spices':
      return <CookingPot className={className} />;
    case 'other':
    default:
      return <Tag className={className} />;
  }
};
