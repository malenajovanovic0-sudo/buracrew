import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import MobileHeader from "./MobileHeader";
import MobileSidebar from "./MobileSidebar";
import DesktopSidebar from "./DesktopSidebar";
import DesktopHeader from "./DesktopHeader";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Changed initial state to false
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (!user) return null;

  const isSkipper = user.role === "skipper";
  const isCharter = user.role === "charter";
  const isAdmin = user.role === "admin";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Allow default behavior for new tab/window (middle click or ctrl/cmd + click)
    if (e.button === 1 || e.ctrlKey || e.metaKey) {
      return;
    }

    e.preventDefault();
    const href = e.currentTarget.getAttribute("href");
    if (href) {
      navigate(href);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile header */}
      <MobileHeader
        isMobileMenuOpen={isMobileMenuOpen}
        toggleMobileMenu={toggleMobileMenu}
        handleLinkClick={handleLinkClick}
      />

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <MobileSidebar
          user={user}
          isSkipper={isSkipper}
          isCharter={isCharter}
          handleLinkClick={handleLinkClick}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
          handleLogout={handleLogout}
        />
      )}

      <div className="flex h-screen overflow-hidden">
        {/* Desktop Sidebar */}
        <DesktopSidebar
          user={user}
          isSkipper={isSkipper}
          isCharter={isCharter}
          isAdmin={isAdmin}
          isSidebarOpen={isSidebarOpen}
          toggleSidebar={toggleSidebar}
          handleLinkClick={handleLinkClick}
          handleLogout={handleLogout}
        />

        {/* Main content */}
        <main className="flex-1 overflow-auto">
          {/* Desktop header */}
          <DesktopHeader
            user={user}
            isSkipper={isSkipper}
            isCharter={isCharter}
            handleLogout={handleLogout}
          />

          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
