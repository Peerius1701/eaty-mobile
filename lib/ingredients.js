/**
 * Merge key for grouping the same ingredient (case-insensitive name + unit).
 */
export function ingredientMergeKey(name, unit) {
  const n = String(name ?? '')
    .trim()
    .toLowerCase()
  const u = String(unit ?? '')
    .trim()
    .toLowerCase()
  return `${n}|||${u}`
}

export function parseQuantity(value) {
  const n = Number(String(value).replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}

/**
 * Merges new structured ingredients into existing shopping items.
 * Same name+unit => quantities add.
 */
export function mergeShoppingItems(existingItems, incoming) {
  const byKey = new Map()

  for (const item of existingItems) {
    const key = item.mergeKey ?? ingredientMergeKey(item.name, item.unit)
    byKey.set(key, { ...item, mergeKey: key })
  }

  for (const row of incoming) {
    const key = ingredientMergeKey(row.name, row.unit)
    const qty = parseQuantity(row.quantity)
    if (!row.name?.trim()) continue

    if (byKey.has(key)) {
      const cur = byKey.get(key)
      byKey.set(key, {
        ...cur,
        quantity: parseQuantity(cur.quantity) + qty,
      })
    } else {
      byKey.set(key, {
        id: row.id,
        mergeKey: key,
        name: String(row.name).trim(),
        quantity: qty,
        unit: String(row.unit ?? '').trim(),
        done: false,
      })
    }
  }

  return Array.from(byKey.values())
}
