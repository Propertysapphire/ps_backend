import { useEffect } from 'react';
import { useModalContext } from '../context/ModalContext';

export const useKeyboardShortcuts = () => {
  const { closeAllModals } = useModalContext();

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Escape closes all open modals / drawers
      if (e.key === 'Escape') {
        closeAllModals();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeAllModals]);
};

export default useKeyboardShortcuts;
