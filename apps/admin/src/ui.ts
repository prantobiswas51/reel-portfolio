// Tailwind class lists shared by several admin components.
const buttonBase = 'min-h-10 rounded-full border px-4 text-sm font-medium disabled:opacity-50'

export const ui = {
  button: `${buttonBase} border-line bg-card`,
  primary: `${buttonBase} border-accent bg-accent text-white`,
  danger: `${buttonBase} border-line bg-card text-danger`,
  // text-base is 16px: any smaller and iOS zooms on focus
  input: 'min-h-11 w-full min-w-0 rounded-xl border border-line bg-card px-3 py-2 text-base',
  card: 'rounded-2xl border border-line bg-card p-4',
  label: 'flex flex-col gap-1 text-sm',
  stack: 'flex flex-col gap-3',
  row: 'flex flex-wrap items-center gap-2',
  grow: 'min-w-0 flex-1 wrap-anywhere',
  error: 'text-danger',
  center: 'mx-auto max-w-[420px] px-4 pt-20',
  title: 'text-3xl leading-tight font-bold tracking-tight uppercase',
  heading: 'text-lg font-bold uppercase',
}
