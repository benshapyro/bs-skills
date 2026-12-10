export async function charge({ items }) {
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  return { total };
}
