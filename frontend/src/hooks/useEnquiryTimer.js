import { useEffect } from 'react';
import { useModalContext } from '../context/ModalContext';
import { useToast } from '../context/ToastContext';

const POPUP_INTERVAL_MS = 2 * 60 * 1000; // 2 minutes

export const useEnquiryTimer = () => {
  const { isEnquiryModalOpen, isVideoModalOpen, openEnquiryModal } =
    useModalContext();
  const { showToast } = useToast();

  useEffect(() => {
    const interval = setInterval(() => {
      // Guard: Do not trigger if any modal is active
      if (isEnquiryModalOpen || isVideoModalOpen) return;

      // Guard: Do not trigger if user is actively focused on an input/textarea/select
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'SELECT')
      ) {
        return;
      }

      openEnquiryModal('Personalized Real Estate Consultation', 'Flats');
      showToast(
        'Advisory Notice: Our Property Sapphire Relationship Managers are available to assist you.',
        'info'
      );
    }, POPUP_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [isEnquiryModalOpen, isVideoModalOpen, openEnquiryModal, showToast]);
};

export default useEnquiryTimer;
