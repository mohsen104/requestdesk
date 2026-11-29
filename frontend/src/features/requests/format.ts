export const formatDate = (value: string) =>
  new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Asia/Tehran',
  }).format(new Date(value))

export const statusLabel = (status: 'new' | 'resolved') =>
  status === 'new' ? 'جدید' : 'رسیدگی‌شده'
