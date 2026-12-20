/** Final price = base price + sum of selected optional services (spec §6). Unknown ids are ignored. */
export function calcTotal(basePrice: number, services: { id: string; price: number }[], selectedIds: string[]) {
  const chosen = new Set(selectedIds);
  return services.reduce((sum, s) => (chosen.has(s.id) ? sum + s.price : sum), basePrice);
}
