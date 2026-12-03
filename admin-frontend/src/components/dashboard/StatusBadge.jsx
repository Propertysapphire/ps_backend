const STATUS_CLASSES = {
  available: 'ps-badge-success',
  completed: 'ps-badge-success',
  closed: 'ps-badge-success',
  reserved: 'ps-badge-warning',
  upcoming: 'ps-badge-warning',
  'under construction': 'ps-badge-warning',
  contacted: 'ps-badge-warning',
  'in progress': 'ps-badge-warning',
  sold: 'ps-badge-danger',
  spam: 'ps-badge-danger',
  new: 'bg-primary-soft text-primary',
}

export function StatusBadge({ status }) {
  const normalized = (status || '').trim().toLowerCase()
  const variantClass =
    STATUS_CLASSES[normalized] || 'bg-surface-secondary text-text-secondary'

  return <span className={`ps-badge ${variantClass}`}>{status || 'Unknown'}</span>
}
