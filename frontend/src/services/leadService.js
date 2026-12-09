/**
 * Property Sapphire - Customer Enquiry Service
 * Generates tracking reference IDs and manages client enquiry submissions
 */

/**
 * Check if an identical enquiry has already been submitted in the current session
 * to prevent accidental double submissions.
 */
export const isDuplicateSubmission = (newLeadData, existingSubmissions = []) => {
  if (!Array.isArray(existingSubmissions) || existingSubmissions.length === 0) return false;

  const cleanPhone = (newLeadData.phone || '').replace(/[\s\-+()]/g, '').slice(-10);
  const cleanEmail = (newLeadData.email || '').trim().toLowerCase();
  const cleanProperty = (newLeadData.propertyName || '').trim().toLowerCase();

  return existingSubmissions.some((l) => {
    const existingPhone = (l.phone || '').replace(/[\s\-+()]/g, '').slice(-10);
    const existingEmail = (l.email || '').trim().toLowerCase();
    const existingProperty = (l.propertyName || '').trim().toLowerCase();

    const matchesContact =
      (cleanPhone && cleanPhone === existingPhone) ||
      (cleanEmail && cleanEmail === existingEmail);
    const matchesProperty = cleanProperty === existingProperty;

    return matchesContact && matchesProperty;
  });
};

/**
 * Register a new customer property enquiry.
 * Generates a unique tracking reference ID and formatted Indian timestamp.
 */
export const registerEnquiry = (leadData) => {
  const year = new Date().getFullYear();
  const suffix = leadData.backendId ?? Math.floor(1000 + Math.random() * 9000);
  const uniqueId = `PS-LEAD-${year}-${suffix}`;
  const now = new Date();
  const formattedDate = `${now.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })} ${now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;

  const newLead = {
    id: uniqueId,
    fullName: (leadData.fullName || '').trim(),
    email: (leadData.email || '').trim(),
    phone: (leadData.phone || '').trim(),
    interestedIn: leadData.category || 'Flats',
    propertyName: (leadData.propertyName || '').trim() || 'General Portfolio Enquiry',
    preferredLocation: (leadData.location || '').trim() || 'Bengaluru Prime Destinations',
    message: (leadData.message || '').trim(),
    date: formattedDate,
    timestamp: Date.now(),
  };

  return newLead;
};

export default {
  registerEnquiry,
  isDuplicateSubmission,
};
