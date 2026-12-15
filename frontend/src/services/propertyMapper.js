import { normalizeCityName } from '../utils/locationUtils.js'

/**
 * Maps backend ProjectListItem / ProjectOut payloads into the shape expected
 * by the customer-facing cards and PropertyDetailPage.
 */

export function formatINRPrice(value) {
  if (value === null || value === undefined || value === '') {
    return 'Price on Request';
  }
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    return 'Price on Request';
  }
  if (num >= 10000000) {
    const cr = Math.round(num / 100000) / 100;
    return `₹${Number.isInteger(cr) ? cr : cr.toFixed(2)} Cr`;
  }
  if (num >= 100000) {
    const lakh = Math.round(num / 1000) / 100;
    return `₹${Number.isInteger(lakh) ? lakh : lakh.toFixed(2)} L`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

function buildDetailMap(details = [], essentialSpecs = null) {
  const map = {};
  if (essentialSpecs && typeof essentialSpecs === 'object') {
    for (const [key, val] of Object.entries(essentialSpecs)) {
      if (key && val) {
        map[key.trim().toLowerCase()] = String(val).trim();
      }
    }
  }
  for (const item of details) {
    if (item?.detail_name && item?.detail_value) {
      map[item.detail_name.trim().toLowerCase()] = item.detail_value.trim();
    }
  }
  return map;
}

function splitCommaList(value) {
  if (!value) return null;
  const parts = value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : null;
}

function deriveStatusType(status) {
  const lower = (status || '').trim().toLowerCase();
  if (lower === 'available' || lower === 'completed') return 'ready';
  if (lower === 'sold') return 'sold';
  return 'ongoing';
}

function formatProjectPrice(priceLabel, rawPrice) {
  if (!priceLabel) return formatINRPrice(rawPrice);

  const label = String(priceLabel).trim();
  if (/^\d+(?:\.\d+)?$/.test(label)) {
    return formatINRPrice(Number(label) * 10000000);
  }

  return priceLabel;
}

export function mapProjectToFrontend(project) {
  if (!project) return null;

  const detailMap = buildDetailMap(project.details || [], project.essential_specs);
  const rawPrice =
    project.price !== null && project.price !== undefined
      ? Number(project.price)
      : 0;
  const formattedPrice = formatProjectPrice(project.price_label, rawPrice);

  const imageUrls = [];
  if (project.main_image) {
    imageUrls.push(project.main_image);
  }
  for (const img of project.images || []) {
    if (img?.image && !imageUrls.includes(img.image)) {
      imageUrls.push(img.image);
    }
  }

  const amenitiesList =
    splitCommaList(detailMap['amenities']) ||
    splitCommaList(detailMap['key highlights']) ||
    splitCommaList(detailMap['facilities']);

  const configurationsList = splitCommaList(detailMap['configurations']);
  const handledKeys = new Set([
    'builder',
    'rera id',
    'rera',
    'possession',
    'configurations',
    'area',
    'super built-up area',
    'plot area',
    'built-up area',
    'available floor area',
    'available area',
    'parking',
    'parking availability',
    'available sizes',
    'plot sizes',
    'approvals',
    'statutory approvals',
    'amenities',
    'key highlights',
    'facilities',
  ]);
  const customDetails = (project.details || []).filter(
    (d) => d?.detail_name && !handledKeys.has(d.detail_name.trim().toLowerCase()),
  );

  return {
    id: String(project.id),
    numericId: project.id,
    slug: project.slug,
    name: project.name,
    builder: project.builder?.name || detailMap['builder'] || 'Property Sapphire',
    builderObj: project.builder
      ? {
          ...project.builder,
          shortName: project.builder.short_name,
          notableProjects: project.builder.notable_projects,
        }
      : null,
    location: project.location || project.city || 'India',
    city: normalizeCityName(project.city),
    category: project.category?.name || 'Properties',
    categoryId: project.category_id,
    categorySlug: project.category?.slug || '',
    configurations: configurationsList,
    startingPrice: formattedPrice,
    priceRange: formattedPrice,
    priceLabel: formattedPrice,
    rawPrice,
    status: project.status || 'Available',
    statusType: deriveStatusType(project.status),
    isFeatured: Boolean(project.is_featured),
    reraId: project.rera_id || detailMap['rera id'] || detailMap['rera'] || null,
    possession: project.possession || detailMap['possession'] || null,
    area: detailMap['area'] || detailMap['super built-up area'] || null,
    plotArea: detailMap['plot area'] || null,
    builtUpArea: detailMap['built-up area'] || null,
    availableArea: detailMap['available floor area'] || detailMap['available area'] || null,
    parking: detailMap['parking'] || detailMap['parking availability'] || null,
    availableSizes: detailMap['available sizes'] || detailMap['plot sizes'] || null,
    approvals: detailMap['approvals'] || detailMap['statutory approvals'] || null,
    amenities: amenitiesList,
    facilities: amenitiesList,
    images: imageUrls,
    imageCount:
      typeof project.image_count === 'number'
        ? Math.max(project.image_count, imageUrls.length)
        : imageUrls.length,
    description: project.description || project.short_description || '',
    shortDescription: project.short_description || '',
    details: project.details || [],
    customDetails,
  };
}

export function getPropertyDetailPath(property) {
  const rawSlug =
    typeof property?.slug === 'string' ? property.slug.trim() : '';
  const fallbackId =
    property?.id !== undefined && property?.id !== null
      ? String(property.id).trim()
      : '';
  const identifier = rawSlug || fallbackId;
  return identifier ? `/properties/${encodeURIComponent(identifier)}` : '/';
}

export function matchCategoryBucket(categoryName = '') {
  const lower = categoryName.trim().toLowerCase();
  if (lower.includes('villa')) return 'villas';
  if (lower.includes('commercial') || lower.includes('office')) return 'commercial';
  if (lower.includes('plot') || lower.includes('land')) return 'plots';
  if (lower.includes('flat') || lower.includes('apartment') || lower.includes('residential')) {
    return 'flats';
  }
  return 'other';
}
