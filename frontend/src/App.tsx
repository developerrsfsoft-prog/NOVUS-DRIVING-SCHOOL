import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';

const HomePage = React.lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const AboutPage = React.lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const DrivingLessonsPage = React.lazy(() => import('./pages/DrivingLessonsPage').then((m) => ({ default: m.DrivingLessonsPage })));
const ServiceDetailPage = React.lazy(() => import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage })));
const AreasWeCoverPage = React.lazy(() => import('./pages/AreasWeCoverPage').then((m) => ({ default: m.AreasWeCoverPage })));
const LocationDetailPage = React.lazy(() => import('./pages/LocationDetailPage').then((m) => ({ default: m.LocationDetailPage })));
const ReviewsPage = React.lazy(() => import('./pages/ReviewsPage').then((m) => ({ default: m.ReviewsPage })));
const FaqsPage = React.lazy(() => import('./pages/FaqsPage').then((m) => ({ default: m.FaqsPage })));
const ContactPage = React.lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const BookingPage = React.lazy(() => import('./pages/BookingPage').then((m) => ({ default: m.BookingPage })));
const LegalPage = React.lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const AdminLoginPage = React.lazy(() => import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const AdminDashboardPage = React.lazy(() => import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function PageLoader() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center text-sm font-semibold text-slate-500">
      Loading Novus Driving School...
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <SiteProvider>
        <AuthProvider>
          <ScrollToTop />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Protected Admin CMS Routes */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/*" element={<AdminDashboardPage />} />

              {/* Public Business Website Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/driving-lessons" element={<DrivingLessonsPage />} />
                <Route path="/driving-lessons/:slug" element={<ServiceDetailPage />} />
                <Route path="/areas-we-cover" element={<AreasWeCoverPage />} />
                <Route path="/areas-we-cover/:slug" element={<LocationDetailPage />} />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/faqs" element={<FaqsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/book-lessons" element={<BookingPage mode="book" />} />
                <Route path="/get-a-quote" element={<BookingPage mode="quote" />} />
                <Route path="/privacy-policy" element={<LegalPage slug="privacy-policy" />} />
                <Route path="/terms-and-conditions" element={<LegalPage slug="terms-and-conditions" />} />
                <Route path="/cookie-policy" element={<LegalPage slug="cookie-policy" />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </AuthProvider>
      </SiteProvider>
    </BrowserRouter>
  );
}

export default App;
