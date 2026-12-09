import React, { createContext, useContext, useState, useCallback } from 'react';
import { registerEnquiry, isDuplicateSubmission } from '../services/leadService';
import { submitEnquiry } from '../services/api';

const LeadContext = createContext(null);

export const LeadProvider = ({ children }) => {
  const [recentEnquiries, setRecentEnquiries] = useState([]);

  const checkDuplicate = useCallback(
    (leadData) => {
      return isDuplicateSubmission(leadData, recentEnquiries);
    },
    [recentEnquiries]
  );

  const addLead = useCallback(async (leadData) => {
    const resolvedCategory = leadData.category || 'Flats';
    const resolvedPropertyName =
      (leadData.propertyName || '').trim() || 'General Portfolio Enquiry';
    const resolvedLocation =
      (leadData.location || '').trim() || 'Bengaluru Prime Destinations';
    const trimmedMessage = (leadData.message || '').trim();

    const payload = {
      customer_name: (leadData.fullName || '').trim(),
      email: (leadData.email || '').trim(),
      phone: (leadData.phone || '').trim(),
      property_category: resolvedCategory,
      preferred_location: resolvedLocation,
      property_name: resolvedPropertyName,
      message: trimmedMessage || null,
    };

    const response = await submitEnquiry(payload);
    const newLead = registerEnquiry({
      ...leadData,
      backendId: response?.id,
    });
    setRecentEnquiries((prev) => [newLead, ...prev]);
    return newLead;
  }, []);

  return (
    <LeadContext.Provider
      value={{
        addLead,
        checkDuplicate,
      }}
    >
      {children}
    </LeadContext.Provider>
  );
};

export const useLeadContext = () => {
  const context = useContext(LeadContext);
  if (!context) {
    throw new Error('useLeadContext must be used within a LeadProvider');
  }
  return context;
};

export default LeadContext;
