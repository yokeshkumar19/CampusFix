import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FlagsmithProvider } from './context/FlagsmithContext';
import { IssueProvider } from './context/IssueContext';
import { Navbar, type PageView } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { BottomNavigation } from './components/layout/BottomNavigation';

import { LoginPage } from './pages/LoginPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { AccessDeniedPage } from './pages/AccessDeniedPage';
import { LandingPage } from './pages/LandingPage';
import { ReportPage } from './pages/ReportPage';
import { MyReportsPage } from './pages/MyReportsPage';
import { ReportDetailPage } from './pages/ReportDetailPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const MainApp: React.FC = () => {
  const { isAuthenticated, isStudent, isEmailVerified, isAdmin, isLoading } = useAuth();

  const [userNavigatedPage, setUserNavigatedPage] = useState<PageView | null>(null);
  const activePage: PageView = userNavigatedPage ?? (isAdmin ? 'admin' : 'landing');
  const [previousPage, setPreviousPage] = useState<PageView>('landing');
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Initializing auth state from Firebase
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FFF4EC] flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-2 border-[#E84A27] border-t-transparent rounded-full animate-spin mb-3" />
        <span className="text-xs text-[#7D4D38] font-medium tracking-tight">Connecting to campus directory...</span>
      </div>
    );
  }

  // 1. Gate: If user is not authenticated, show institutional Login/Registration page
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // 2. Gate: Block access to protected student pages until real email verification is complete
  if (isStudent && !isEmailVerified) {
    return <VerifyEmailPage />;
  }

  const handleSelectIssue = (id: string) => {
    setSelectedIssueId(id);
    setPreviousPage(activePage);
    setUserNavigatedPage('detail');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleNavigate = (page: PageView) => {
    // Admins do not file incident reports; redirect to triage
    const targetPage = isAdmin && page === 'report' ? 'admin' : page;
    setPreviousPage(activePage);
    setUserNavigatedPage(targetPage);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleBackFromDetail = () => {
    setUserNavigatedPage(previousPage === 'detail' ? (isAdmin ? 'admin' : 'landing') : previousPage);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF4EC] text-[#3B1F14] antialiased selection:bg-[#FFC9A8] selection:text-[#3B1F14] font-sans">
      {/* Accessible skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-1.5 focus:bg-[#E84A27] focus:text-white focus:rounded-lg focus:shadow text-xs font-medium"
      >
        Skip to main content
      </a>

      {/* Top Navbar with unchangeable RBAC badge */}
      <Navbar
        activePage={activePage}
        setActivePage={handleNavigate}
        onSelectIssue={handleSelectIssue}
        onToggleSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
      />

      {/* Workspace Body: Sidebar + Main Content */}
      <div className="flex-1 flex w-full">
        <Sidebar
          activePage={activePage}
          onNavigate={handleNavigate}
          isOpenMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* Main Content Area */}
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 md:pl-60 w-full focus:outline-none min-h-[calc(100vh-56px)] flex flex-col justify-between pb-20 md:pb-0 overflow-x-hidden"
        >
          <div className="p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
            {/* ROUTE GUARD: If non-admin attempts to access admin console, render 403 Access Denied */}
            {activePage === 'admin' && !isAdmin ? (
              <AccessDeniedPage
                onReturnHome={() => handleNavigate('landing')}
                onViewMyReports={() => handleNavigate('my_reports')}
              />
            ) : (
              <>
                {activePage === 'landing' && (
                  <LandingPage onNavigate={handleNavigate} onSelectIssue={handleSelectIssue} />
                )}

                {activePage === 'report' && (
                  isAdmin ? (
                    <AdminDashboardPage onSelectIssue={handleSelectIssue} />
                  ) : (
                    <ReportPage onNavigate={handleNavigate} onSelectIssue={handleSelectIssue} />
                  )
                )}

                {activePage === 'my_reports' && (
                  <MyReportsPage onNavigate={handleNavigate} onSelectIssue={handleSelectIssue} />
                )}

                {activePage === 'detail' && selectedIssueId && (
                  <ReportDetailPage
                    issueId={selectedIssueId}
                    onBack={handleBackFromDetail}
                  />
                )}

                {activePage === 'admin' && isAdmin && (
                  <AdminDashboardPage
                    onSelectIssue={handleSelectIssue}
                  />
                )}
              </>
            )}
          </div>

          {/* Institutional Operations Footer */}
          <footer className="mt-auto border-t border-[#EBD0C2] bg-[#FDF2EA] py-4 px-4 sm:px-6 text-xs text-[#7D4D38] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2 text-center sm:text-left">
              <span className="font-semibold text-[#3B1F14]">CampusFix operations console</span>
              <span className="hidden sm:inline">•</span>
              <span>Physical plant management v2.4 (RBAC enforced)</span>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span>Emergency hotline: ext. 4400</span>
            </div>
          </footer>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (md:hidden) */}
      <BottomNavigation activePage={activePage} onNavigate={handleNavigate} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <FlagsmithProvider>
        <IssueProvider>
          <MainApp />
        </IssueProvider>
      </FlagsmithProvider>
    </AuthProvider>
  );
};

export default App;
