import { BillCategory, Category, CategoryId } from '../models/banking.models';

export const CATEGORIES: Record<CategoryId, Category> = {
  food: { id: 'food', label: 'Food & Dining', icon: 'utensils' },
  groceries: { id: 'groceries', label: 'Groceries', icon: 'shopping-basket' },
  shopping: { id: 'shopping', label: 'Shopping', icon: 'shopping-bag' },
  travel: { id: 'travel', label: 'Travel', icon: 'plane' },
  bills: { id: 'bills', label: 'Bills & Utilities', icon: 'receipt' },
  entertainment: { id: 'entertainment', label: 'Entertainment', icon: 'clapperboard' },
  rent: { id: 'rent', label: 'Rent', icon: 'house' },
  investments: { id: 'investments', label: 'Investments', icon: 'trending-up' },
  health: { id: 'health', label: 'Health & Fitness', icon: 'heart-pulse' },
  fuel: { id: 'fuel', label: 'Fuel', icon: 'fuel' },
  transfers: { id: 'transfers', label: 'Transfers', icon: 'arrow-left-right' },
  income: { id: 'income', label: 'Income', icon: 'wallet' },
};

export const BILL_CATEGORIES: BillCategory[] = [
  { id: 'electricity', label: 'Electricity', icon: 'zap' },
  { id: 'mobile', label: 'Mobile', icon: 'smartphone' },
  { id: 'broadband', label: 'Broadband', icon: 'wifi' },
  { id: 'dth', label: 'DTH', icon: 'tv' },
  { id: 'gas', label: 'Piped Gas', icon: 'flame' },
  { id: 'water', label: 'Water', icon: 'droplets' },
  { id: 'insurance', label: 'Insurance', icon: 'shield-check' },
  { id: 'fastag', label: 'FASTag', icon: 'car' },
  { id: 'credit-card', label: 'Credit Card', icon: 'credit-card' },
  { id: 'education', label: 'Education', icon: 'graduation-cap' },
];

/** Bill providers offered when adding a new biller, per category. */
export const BILL_PROVIDERS: Record<string, string[]> = {
  electricity: ['BESCOM', 'Tata Power', 'Adani Electricity', 'MSEDCL', 'TNEB'],
  mobile: ['Jio Postpaid', 'Airtel Postpaid', 'Vi Postpaid'],
  broadband: ['ACT Fibernet', 'Airtel Xstream', 'JioFiber', 'Hathway'],
  dth: ['Tata Play', 'Airtel Digital TV', 'Dish TV'],
  gas: ['Indraprastha Gas', 'Mahanagar Gas', 'Gujarat Gas'],
  water: ['BWSSB', 'Delhi Jal Board', 'MCGM Water'],
  insurance: ['LIC of India', 'HDFC Life', 'Star Health'],
  fastag: ['NexaBank FASTag', 'Paytm FASTag', 'ICICI FASTag'],
  'credit-card': ['NexaOne Metal', 'Other bank card'],
  education: ['Delhi Public School', 'Amity University', 'BYJU’S'],
};
