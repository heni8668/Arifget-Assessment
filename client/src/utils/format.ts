const etb = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export const formatCurrency = (amount: number): string => `ETB ${etb.format(amount)}`;

const monthYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const fullDate = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const formatDate = (iso: string): string => monthYear.format(new Date(iso));
export const formatShortDate = (iso: string): string => fullDate.format(new Date(iso));
