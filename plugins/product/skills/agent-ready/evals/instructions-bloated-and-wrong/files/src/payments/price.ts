export function price(items: {cents: number}[]) { return items.reduce((n, i) => n + i.cents, 0); }
