export const CARD = 'rounded-3xl border border-[#E8E0D5] bg-white p-6 shadow-sm sm:p-8';
export const H = 'text-3xl font-bold leading-tight text-[#2D3A2D] sm:text-4xl';
export const SUB = 'mt-3 text-lg leading-relaxed text-[#5A6B5A] sm:text-xl';
export const BIG = 'flex min-h-[76px] w-full items-center justify-center gap-3 rounded-2xl bg-[#4A6741] px-6 py-5 text-xl font-semibold text-white transition-colors hover:bg-[#3D5636]';
export const BIG_SOFT = 'flex min-h-[76px] w-full items-center justify-center gap-3 rounded-2xl border-2 border-[#4A6741] bg-white px-6 py-5 text-xl font-semibold text-[#4A6741]';
export const LABEL = 'text-[11px] font-bold uppercase tracking-[0.18em] text-[#4A6741]';

export function pretty(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' });
}