export const generateId = (prefix, data = []) => {
  if (!Array.isArray(data) || data.length === 0) {
    return `${prefix}001`
  }

  const lastId = data
    .map(item => item.id)
    .filter(id => id && id.startsWith(prefix))
    .sort()
    .pop()

  if (!lastId) return `${prefix}001`

  const nextNumber = parseInt(lastId.replace(prefix, ''), 10) + 1

  return `${prefix}${String(nextNumber).padStart(3, '0')}`
}
