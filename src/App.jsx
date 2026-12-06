import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import HomePage from './pages/HomePage';
import DemosPage from './pages/DemosPage';
import FeaturesPage from './pages/FeaturesPage';
import PackagesPage from './pages/PackagesPage';
import FAQPage from './pages/FAQPage';
import InvitationPage from './pages/InvitationPage';
import MazenFaridaPage from './pages/MazenFaridaPage';
import MohamedSalmaPage from './pages/MohamedSalmaPage';
import VelvetPage from './pages/VelvetPage';
import RoseArchPage from './pages/RoseArchPage';
import LunePage from './pages/LunePage';
import PearlPage from './pages/PearlPage';
import VeilPage from './pages/VeilPage';
import SageGardenPage from './pages/SageGardenPage';
import VelvetVoicePage from './pages/VelvetVoicePage';
import RozanaPage from './pages/RozanaPage';
import VelvetScrollPage from './pages/VelvetScrollPage';
import BookScrollInvitationPage from './pages/BookScrollInvitationPage';
import ResponsesDashboardPage from './pages/ResponsesDashboardPage';
import GuestDashboardPage from './pages/GuestDashboardPage';
import LinkGeneratorPage from './pages/LinkGeneratorPage';
import QRCardPage from './pages/QRCardPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function CanonicalManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    const cleanPath = pathname.endsWith('/') && pathname.length > 1 ? pathname.slice(0, -1) : pathname;
    canonical.setAttribute('href', `https://wisal-app-six.vercel.app${cleanPath}`);
  }, [pathname]);
  return null;
}

function LayoutWrapper() {
  const location = useLocation();
  const isInvitationRoute =
    location.pathname.startsWith('/invite/') ||
    location.pathname.startsWith('/responses/') ||
    location.pathname === '/mazen-farida' ||
    location.pathname === '/mohamed-salma' ||
    location.pathname === '/mohamed-salma-v2' ||
    location.pathname === '/velvet' ||
    location.pathname === '/rosearch' ||
    location.pathname === '/lune' ||
    location.pathname === '/ahmed-mia' ||
    location.pathname === '/ahmed-adel-mia-khalifa' ||
    location.pathname === '/ahmed-nancy' ||
    location.pathname === '/ahmed-adel-nancy-ajram' ||
    location.pathname === '/pearl' ||
    location.pathname === '/veil' ||
    location.pathname === '/sage-garden' ||
    location.pathname === '/velvet-voice' ||
    location.pathname === '/rozana' ||
    location.pathname === '/velvet-scroll' ||
    location.pathname === '/rose-blush' ||
    location.pathname === '/royal-marigold' ||
    location.pathname === '/midnight-gold' ||
    location.pathname === '/ivory-sage';

  return (
    <div className="app-layout-container">
      <ScrollToTop />
      <CanonicalManager />
      {!isInvitationRoute && <Header />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/demos" element={<DemosPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/mazen-farida" element={<MazenFaridaPage />} />
        <Route path="/mohamed-salma" element={<MohamedSalmaPage />} />
        <Route path="/mohamed-salma-v2" element={<MohamedSalmaPage version={2} />} />
        <Route path="/invite/mohamed-salma" element={<MohamedSalmaPage />} />
        <Route path="/invite/mohamed-salma-v2" element={<MohamedSalmaPage version={2} />} />
        <Route path="/velvet" element={<VelvetPage />} />
        <Route path="/invite/velvet" element={<VelvetPage />} />
        <Route path="/rosearch" element={<RoseArchPage />} />
        <Route path="/invite/rosearch" element={<RoseArchPage />} />
        <Route path="/lune" element={<LunePage />} />
        <Route path="/invite/lune" element={<LunePage />} />
        <Route path="/ahmed-mia" element={<LunePage />} />
        <Route path="/invite/ahmed-mia" element={<LunePage />} />
        <Route path="/ahmed-adel-mia-khalifa" element={<LunePage />} />
        <Route path="/invite/ahmed-adel-mia-khalifa" element={<LunePage />} />
        <Route path="/ahmed-nancy" element={<LunePage />} />
        <Route path="/invite/ahmed-nancy" element={<LunePage />} />
        <Route path="/ahmed-adel-nancy-ajram" element={<LunePage />} />
        <Route path="/invite/ahmed-adel-nancy-ajram" element={<LunePage />} />
        <Route path="/pearl" element={<PearlPage />} />
        <Route path="/invite/pearl" element={<PearlPage />} />
        <Route path="/veil" element={<VeilPage />} />
        <Route path="/invite/veil" element={<VeilPage />} />
        <Route path="/sage-garden" element={<SageGardenPage />} />
        <Route path="/invite/sage-garden" element={<SageGardenPage />} />
        <Route path="/velvet-voice" element={<VelvetVoicePage />} />
        <Route path="/invite/velvet-voice" element={<VelvetVoicePage />} />
        <Route path="/rozana" element={<RozanaPage />} />
        <Route path="/invite/rozana" element={<RozanaPage />} />
        <Route path="/velvet-scroll" element={<VelvetScrollPage />} />
        <Route path="/invite/velvet-scroll" element={<VelvetScrollPage />} />
        <Route path="/rose-blush" element={<BookScrollInvitationPage themeKey="rose-blush" />} />
        <Route path="/invite/rose-blush" element={<BookScrollInvitationPage themeKey="rose-blush" />} />
        <Route path="/royal-marigold" element={<BookScrollInvitationPage themeKey="royal-marigold" />} />
        <Route path="/invite/royal-marigold" element={<BookScrollInvitationPage themeKey="royal-marigold" />} />
        <Route path="/midnight-gold" element={<BookScrollInvitationPage themeKey="midnight-gold" />} />
        <Route path="/invite/midnight-gold" element={<BookScrollInvitationPage themeKey="midnight-gold" />} />
        <Route path="/ivory-sage" element={<BookScrollInvitationPage themeKey="ivory-sage" />} />
        <Route path="/invite/ivory-sage" element={<BookScrollInvitationPage themeKey="ivory-sage" />} />
        <Route path="/invite/:slug" element={<InvitationPage />} />
        <Route path="/responses/:invitationId" element={<ResponsesDashboardPage />} />
        <Route path="/guests" element={<GuestDashboardPage />} />
        <Route path="/admin" element={<GuestDashboardPage />} />
        <Route path="/dashboard" element={<GuestDashboardPage />} />
        <Route path="/links" element={<LinkGeneratorPage />} />
        <Route path="/card" element={<QRCardPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
      {!isInvitationRoute && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LayoutWrapper />
    </BrowserRouter>
  );
}
