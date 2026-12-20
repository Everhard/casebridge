/** Склеює класи, пропускаючи порожні значення. */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}

export const btn =
  'inline-flex cursor-pointer items-center gap-2 rounded-control border border-line bg-white px-4 py-2.5 text-[13px] font-bold transition hover:border-[#cfd5e0] [&_svg]:size-4'

export const btnPrimary =
  'inline-flex cursor-pointer items-center gap-2 rounded-control border border-accent bg-accent px-4 py-2.5 text-[13px] font-bold text-white shadow-[0_6px_16px_rgb(47_107_255/0.3)] transition hover:bg-accent-hover [&_svg]:size-4'

export const btnDanger =
  'inline-flex cursor-pointer items-center gap-2 rounded-control border border-danger bg-danger px-4 py-2.5 text-[13px] font-bold text-white transition hover:brightness-95 disabled:cursor-default disabled:opacity-60 [&_svg]:size-4'

export const badge =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold before:size-1.5 before:rounded-full before:bg-current before:content-['']"

export const panel = 'rounded-card bg-white shadow-card'

export const formControl =
  'w-full rounded-control border border-line bg-[#fbfcfd] px-3 py-2.5 outline-0 transition focus:border-accent focus:bg-white focus:ring-4 focus:ring-accent-soft read-only:text-ink-3'

export const closeBtn =
  'grid size-[34px] cursor-pointer place-items-center rounded-control border-0 text-lg'
