/**
 * Formats a numeric price into a formatted string with currency (matching the design: 45 ريال)
 * @param {number|string} price 
 * @param {string} currency 
 * @returns {string}
 */
export function formatPrice(price, currency = 'ريال') {
  const num = Number(price) || 0;
  // Format without unnecessary decimal trailing zeroes if integer (e.g. 45 ريال)
  const formatted = num % 1 === 0 ? num.toString() : num.toFixed(2);
  return `${formatted} ${currency}`;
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
