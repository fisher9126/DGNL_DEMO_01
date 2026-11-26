import { categoryNames } from '../data/sample.js';

const vndFormatter = new Intl.NumberFormat('vi-VN');

export function formatCurrency(price) {
  const num = Number(price);
  if (!Number.isFinite(num)) return '0 ₫';
  return `${vndFormatter.format(num)} ₫`;
}

export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function getCategoryName(categoryId, categories = []) {
  const found = categories.find((c) => c.id === categoryId);
  if (found) return found.name;
  return categoryNames[categoryId] || categoryId || '—';
}
