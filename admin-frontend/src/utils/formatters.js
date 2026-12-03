export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatCurrentDate() {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())
}

export function formatPrice(value) {
  if (value === null || value === undefined || value === '') return '—'
  const numeric = Number(value)
  if (Number.isNaN(numeric)) return String(value)

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numeric)
}

export function formatIndianPhone(phone) {
  if (!phone) return '—'
  const raw = String(phone).trim()
  if (!raw) return '—'

  const digits = raw.replace(/\D/g, '')
  if (digits.length === 10) {
    return `+91 ${digits}`
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2)}`
  }
  if (raw.startsWith('+91')) {
    return `+91 ${raw.slice(3).trim()}`
  }
  if (raw.startsWith('+')) {
    return raw
  }
  return `+91 ${raw}`
}

export function parseEnquiryFields(enquiry) {
  if (!enquiry) {
    return {
      propertyCategory: '—',
      preferredLocation: '—',
      propertyName: 'General Enquiry',
      message: '',
    }
  }

  let parsedCategory = ''
  let parsedProperty = ''
  let parsedLocation = ''
  let parsedMessage = enquiry.message || ''

  if (
    typeof enquiry.message === 'string' &&
    enquiry.message.includes('|') &&
    /(?:Category|Property|Preferred Location|Message):/i.test(enquiry.message)
  ) {
    const parts = enquiry.message.split('|').map((part) => part.trim())
    const remainingParts = []

    for (const part of parts) {
      const catMatch = part.match(/^Category:\s*(.+)$/i)
      const propMatch = part.match(/^Property:\s*(.+)$/i)
      const locMatch = part.match(/^Preferred Location:\s*(.+)$/i)
      const msgMatch = part.match(/^Message:\s*(.*)$/i)

      if (catMatch) {
        parsedCategory = catMatch[1].trim()
      } else if (propMatch) {
        parsedProperty = propMatch[1].trim()
      } else if (locMatch) {
        parsedLocation = locMatch[1].trim()
      } else if (msgMatch) {
        remainingParts.push(msgMatch[1].trim())
      } else {
        remainingParts.push(part)
      }
    }

    parsedMessage = remainingParts.filter(Boolean).join(' | ')
  }

  return {
    propertyCategory:
      enquiry.property_category ||
      enquiry.category?.name ||
      enquiry.project?.category?.name ||
      parsedCategory ||
      '—',
    preferredLocation:
      enquiry.preferred_location ||
      enquiry.project?.location ||
      parsedLocation ||
      '—',
    propertyName:
      enquiry.property_name ||
      enquiry.project?.name ||
      parsedProperty ||
      'General Enquiry',
    message: parsedMessage,
  }
}
