export function formatBDT(amount: number, options?: { compact?: boolean }): string {
  if (options?.compact) {
    if (Math.abs(amount) >= 10000000) return `৳${(amount / 10000000).toFixed(1)}কো`;
    if (Math.abs(amount) >= 100000) return `৳${(amount / 100000).toFixed(1)}লক্ষ`;
    if (Math.abs(amount) >= 1000) return `৳${(amount / 1000).toFixed(1)}K`;
  }
  const formatted = amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `৳${formatted}`;
}
