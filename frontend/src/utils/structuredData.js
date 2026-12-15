import { CONTACT_INFO } from './contactInfo.js';
import { getSiteUrl, SEO_CONFIG, toAbsoluteUrl } from './seoConfig.js';
import { matchCategoryBucket } from '../services/propertyMapper.js';

function stripHtmlTags(text) {
  if (!text || typeof text !== 'string') return '';
  return text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SEO_CONFIG.brandName,
    url: getSiteUrl(),
    logo: toAbsoluteUrl('/assets/logo.png'),
    email: CONTACT_INFO.email,
    telephone: [
      CONTACT_INFO.primaryPhoneDisplay,
      CONTACT_INFO.secondaryPhoneDisplay,
    ],
    hasMap: CONTACT_INFO.googleMapsUrl,
  };
}

export function buildWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SEO_CONFIG.brandName,
    url: getSiteUrl(),
  };
}

export function buildBreadcrumbSchema(items = []) {
  const validItems = items.filter((item) => item?.name && item?.path);
  if (validItems.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: validItems.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}

export function buildPropertySchema(property, canonicalPath, fallbackDescription = '') {
  if (!property?.name || !canonicalPath) return null;

  const bucket = matchCategoryBucket(property.category || '');
  let schemaType = 'Residence';
  if (bucket === 'flats') schemaType = 'Apartment';
  else if (bucket === 'villas') schemaType = 'House';
  else if (bucket === 'commercial') schemaType = 'RealEstateListing';

  const absoluteUrl = toAbsoluteUrl(canonicalPath);
  const cleanDescription = stripHtmlTags(
    property.shortDescription || fallbackDescription,
  );

  const schema = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: property.name,
    url: absoluteUrl,
  };

  if (cleanDescription) {
    schema.description = cleanDescription;
  }

  if (Array.isArray(property.images) && property.images.length > 0) {
    schema.image = property.images.map((img) => toAbsoluteUrl(img));
  }

  if (property.location || property.city) {
    const address = {
      '@type': 'PostalAddress',
      addressCountry: 'IN',
    };
    if (property.location) address.streetAddress = property.location;
    if (property.city) address.addressLocality = property.city;
    schema.address = address;
  }

  if (Number(property.rawPrice) > 0) {
    schema.offers = {
      '@type': 'Offer',
      price: Number(property.rawPrice),
      priceCurrency: 'INR',
      url: absoluteUrl,
    };
  }

  if (property.builder && property.builder !== SEO_CONFIG.brandName) {
    schema.brand = {
      '@type': 'Organization',
      name: property.builder,
    };
  }

  return schema;
}
