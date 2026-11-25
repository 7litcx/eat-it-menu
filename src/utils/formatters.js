/**
 * Formats a numeric price into a formatted string with currency
 * @param {number|string} price 
 * @param {string} currency 
 * @returns {string}
 */
export function formatPrice(price, currency = 'ر.س') {
  const num = Number(price) || 0;
  return `${num.toFixed(2)} ${currency}`;
}

/**
 * Formats a date string into Arabic locale date/time
 * @param {string|Date} date 
 * @returns {string}
 */
export function formatDate(date) {
  if (!date) return '';
  return new Date(date).toLocaleString('ar-SA', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
