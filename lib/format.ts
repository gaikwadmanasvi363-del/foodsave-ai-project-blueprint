export function formatTimeLeft(ms: number) {
  if (ms <= 0) return 'Expired'
  const totalMinutes = Math.floor(ms / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours >= 24) return `${Math.floor(hours / 24)}d ${hours % 24}h left`
  if (hours === 0) return `${minutes}m left`
  return `${hours}h ${minutes}m left`
}

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function formatQuantity(quantity: number, unit: string) {
  const n = Number(quantity)
  return `${Number.isInteger(n) ? n : n.toFixed(1)} ${unit}`
}
