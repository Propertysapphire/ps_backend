import React, { createContext, useContext, useState, useCallback } from 'react';

const ModalContext = createContext(null);

export const ModalProvider = ({ children }) => {
  // Enquiry Modal State
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [activePropertyName, setActivePropertyName] = useState('');
  const [activeCategory, setActiveCategory] = useState('Flats');
  const [activeMessage, setActiveMessage] = useState('');

  // Video Player Modal State
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);

  // Mobile Drawer State
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // Enquiry Modal Actions
  const openEnquiryModal = useCallback(
    (propertyName = '', category = 'Flats', initialMessage = '') => {
      setActivePropertyName(propertyName);
      setActiveCategory(category || 'Flats');
      setActiveMessage(initialMessage || '');
      setIsEnquiryModalOpen(true);
    },
    [],
  );

  const closeEnquiryModal = useCallback(() => {
    setIsEnquiryModalOpen(false);
  }, []);

  // Video Modal Actions
  const openVideoModal = useCallback((video) => {
    setActiveVideo(video);
    setIsVideoModalOpen(true);
  }, []);

  const closeVideoModal = useCallback(() => {
    setIsVideoModalOpen(false);
    setActiveVideo(null);
  }, []);

  // Mobile Drawer Actions
  const toggleMobileDrawer = useCallback((open) => {
    setIsMobileDrawerOpen((prev) => (typeof open === 'boolean' ? open : !prev));
  }, []);

  const closeAllModals = useCallback(() => {
    setIsEnquiryModalOpen(false);
    setIsVideoModalOpen(false);
    setIsMobileDrawerOpen(false);
  }, []);

  return (
    <ModalContext.Provider
      value={{
        isEnquiryModalOpen,
        activePropertyName,
        activeCategory,
        activeMessage,
        openEnquiryModal,
        closeEnquiryModal,
        isVideoModalOpen,
        activeVideo,
        openVideoModal,
        closeVideoModal,
        isMobileDrawerOpen,
        toggleMobileDrawer,
        closeAllModals,
      }}
    >
      {children}
    </ModalContext.Provider>
  );
};

export const useModalContext = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModalContext must be used within a ModalProvider');
  }
  return context;
};

export default ModalContext;
