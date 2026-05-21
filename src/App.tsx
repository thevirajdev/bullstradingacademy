import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom'
import { MainLayout } from '@/components/layout/main-layout'
import { Home } from '@/pages/home'
import { Events } from '@/pages/events'
import { EventDetails } from '@/pages/event-details'
import { About } from '@/pages/about'
import { Blog } from '@/pages/blog'
import { BlogDetails } from '@/pages/blog-details'
import { NotFound } from '@/pages/not-found'
import { TermsOfService } from '@/pages/legal/terms'
import { PrivacyPolicy } from '@/pages/legal/privacy'
import { RefundPolicy } from '@/pages/legal/refund'
import { Disclaimer } from '@/pages/legal/disclaimer'
import { EventPayment } from '@/pages/event-payment'
import ScrollToTop from '@/components/layout/scroll-to-top'
import { Preloader } from '@/components/ui/preloader'
import { AdminDashboard } from '@/pages/admin/dashboard'

import { AdminEvents } from './pages/admin/events'
import { AdminAbout } from './pages/admin/about'
import { AdminBlog } from './pages/admin/blog'
import { AdminContact } from './pages/admin/contact'
import { AdminNavbar } from './pages/admin/navbar'
import { AdminFooter } from './pages/admin/footer'
import { AdminHomepage } from './pages/admin/homepage'
import { AdminLogin } from './pages/admin/login'

// New Phase 1 & 2 CRM/LMS Admin Pages
import { AdminLeads } from './pages/admin/leads'
import { AdminForms } from './pages/admin/forms'
import { AdminPayments } from './pages/admin/payments'
import { AdminBatches } from './pages/admin/batches'
import { AdminLiveClasses } from './pages/admin/live-classes'
import { AdminStudents } from './pages/admin/students'
import { AdminNotifications } from './pages/admin/notifications'
import { AdminSupport } from './pages/admin/support'
import { AdminAnalytics } from './pages/admin/analytics'
import { AdminAutomation } from './pages/admin/automation'
import { AdminTeam } from './pages/admin/team'
import { AdminSettings } from './pages/admin/settings'

function LayoutWrapper() {
  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  )
}

function App() {
  return (
    <Router>
      <Preloader />
      <ScrollToTop />
      <Routes>
        {/* Admin Route - No MainLayout */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/homepage" element={<AdminHomepage />} />
        <Route path="/admin/events" element={<AdminEvents />} />
        <Route path="/admin/about" element={<AdminAbout />} />
        <Route path="/admin/blog" element={<AdminBlog />} />
        <Route path="/admin/contact" element={<AdminContact />} />
        <Route path="/admin/navbar" element={<AdminNavbar />} />
        <Route path="/admin/footer" element={<AdminFooter />} />
        
        {/* CRM/LMS Routes */}
        <Route path="/admin/leads" element={<AdminLeads />} />
        <Route path="/admin/forms" element={<AdminForms />} />
        <Route path="/admin/payments" element={<AdminPayments />} />
        <Route path="/admin/batches" element={<AdminBatches />} />
        <Route path="/admin/live-classes" element={<AdminLiveClasses />} />
        <Route path="/admin/students" element={<AdminStudents />} />
        <Route path="/admin/notifications" element={<AdminNotifications />} />
        <Route path="/admin/support" element={<AdminSupport />} />
        <Route path="/admin/analytics" element={<AdminAnalytics />} />
        <Route path="/admin/automation" element={<AdminAutomation />} />
        <Route path="/admin/team" element={<AdminTeam />} />
        <Route path="/admin/settings" element={<AdminSettings />} />

        {/* Public Routes - Wrapped in MainLayout */}
        <Route element={<LayoutWrapper />}>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/event-payment" element={<EventPayment />} />
          <Route path="/about" element={<About />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:id" element={<BlogDetails />} />

          {/* Legal Routes */}
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/refund" element={<RefundPolicy />} />
          <Route path="/disclaimer" element={<Disclaimer />} />

          {/* Catch-all 404 route */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
