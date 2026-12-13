export function formatCurrency(amount, currency = 'VND') {
  const number = Number(amount);
  const language = document.documentElement.lang === 'en' ? 'en-GB' : 'vi-VN';
  return new Intl.NumberFormat(language, {style:'currency',currency:currency || 'VND',minimumFractionDigits:currency==='PHP'?2:0,maximumFractionDigits:currency==='PHP'?2:0}).format(Number.isFinite(number)?number:0);
}
// Compatibility export; new prices are VND. Historical order views pass their currency.
export const formatCurrencyPHP = formatCurrency;
export default formatCurrency;
