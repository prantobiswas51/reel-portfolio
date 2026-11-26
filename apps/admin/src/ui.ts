// Tailwind class lists shared by several admin components.
const buttonBase = 'min-h-11 rounded-[10px] border px-3.5 disabled:opacity-50'

export const ui = {
  button: `${buttonBase} border-line bg-card`,
  primary: `${buttonBase} border-ink bg-ink font-semibold text-page`,
  danger: `${buttonBase} border-line bg-card text-danger`,
  // text-base is 16px: any smaller and iOS zooms on focus
  input: 'min-h-11 w-full min-w-0 rounded-[10px] border border-line bg-page px-3 py-2 text-base',
  card: 'rounded-[14px] border border-line bg-card p-3.5',
  label: 'flex flex-col gap-1 text-sm',
  stack: 'flex flex-col gap-3',
  row: 'flex flex-wrap items-center gap-2',
  grow: 'min-w-0 flex-1 wrap-anywhere',
  error: 'text-danger',
  main: 'mx-auto max-w-[720px] px-4 pt-5 pb-12',
  heading: 'mt-7 mb-3 text-lg font-bold',
  list: 'mt-3 grid gap-2.5',
}
