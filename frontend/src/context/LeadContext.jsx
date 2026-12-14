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
    const trimmedEmail = (leadData.email || '').trim();
    const trimmedCategory = (leadData.category || '').trim();
    const trimmedLocation = (leadData.location || '').trim();
    const trimmedPropertyName = (leadData.propertyName || '').trim();
    const trimmedMessage = (leadData.message || '').trim();

    const payload = {
      customer_name: (leadData.fullName || '').trim(),
      email: trimmedEmail || null,
      phone: (leadData.phone || '').trim(),
      property_category: trimmedCategory || null,
      preferred_location: trimmedLocation || null,
      property_name: trimmedPropertyName || null,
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
