export const money = (n: number) => '₹' + n.toLocaleString('en-IN')
export const date = (d: string) =>
  new Date(d + 'T12:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
