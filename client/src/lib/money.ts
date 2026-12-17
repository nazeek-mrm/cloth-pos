// Money is stored as integer cents and only formatted to LKR when shown on screen.
const fmt = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  minimumFractionDigits: 2,
});

export const formatLKR = (cents: number) => fmt.format(cents / 100);
