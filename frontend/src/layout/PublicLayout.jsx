import React from 'react';
import { Outlet } from 'react-router-dom';
import TopBar from '../components/layout/TopBar';
import Navbar from '../components/layout/Navbar';
import MobileDrawer from '../components/layout/MobileDrawer';
import Footer from '../components/layout/Footer';
import FloatingCallback from '../components/layout/FloatingCallback';
import Toast from '../components/common/Toast';
import EnquiryModal from '../components/modals/EnquiryModal';
import VideoModal from '../components/modals/VideoModal';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useEnquiryTimer } from '../hooks/useEnquiryTimer';

export const PublicLayout = () => {
  // Activate global keyboard shortcuts (Escape key)
  useKeyboardShortcuts();

  // Activate 2-minute recurring enquiry timer with safeguards
  useEnquiryTimer();

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-sans selection:bg-[#C6A15B] selection:text-[#102B50]">
      {/* Top Advisory Contact Bar */}
      <TopBar />

      {/* Sticky Main Navigation */}
      <Navbar />

      {/* Mobile Slide-out Drawer */}
      <MobileDrawer />

      {/* Main Routed Page Content */}
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>

      {/* Shared Luxury Footer */}
      <Footer />

      {/* Floating Bottom-Left Callback CTA */}
      <FloatingCallback />

      {/* Toast Notification Container */}
      <Toast />

      {/* Global Interactive Modals */}
      <EnquiryModal />
      <VideoModal />
    </div>
  );
};

export default PublicLayout;
