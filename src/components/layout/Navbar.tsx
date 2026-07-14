import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, User, LogOut, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Logo from "@/assets/logo-white.png";
import { getProfilePhotoUrl } from "@/integrations/supabase/util/skipper";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  useEffect(() => {
    let isMounted = true;
    async function loadPhoto() {
      if (!user?.id) {
        setProfilePhotoUrl(null);
        return;
      }
      const url = await getProfilePhotoUrl(user.id);
      if (isMounted) setProfilePhotoUrl(url);
    }
    loadPhoto();
    return () => { isMounted = false; };
  }, [user?.id]);

  const closeMobile = () => setIsMobileMenuOpen(false);

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 font-montserrat ${isScrolled ? "bg-white/90 backdrop-blur-md shadow-sm" : "bg-white"}`}>
        <div className="border-b border-gray-200">
          <div className="container mx-auto px-4 md:px-10 w-full">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center h-16 relative">
              <div className="flex items-center">
                <Link to="/" className="relative flex items-start">
                  <img
                    src={Logo}
                    alt="BuraCrew"
                    className={`block h-[120px] w-auto ${isScrolled ? "opacity-90" : "opacity-100"} absolute top-0 left-0 -translate-y-14`}
                  />
                  <span className="block h-full w-[140px] opacity-0 pointer-events-none" />
                </Link>
              </div>

              <nav className="hidden md:flex items-center justify-center space-x-1 justify-self-center pl-12">
                <Link to="/" className="px-4 py-2 rounded-md text-navy-800 hover:text-ocean-600 transition-all duration-200 hover:scale-105">
                  Home
                </Link>
                <Link to="/charter-partners" className="px-4 py-2 rounded-md text-navy-800 hover:text-ocean-600 transition-all duration-200 hover:scale-105">
                  Charter Partners
                </Link>
                <Link to="/how-it-works" className="px-4 py-2 rounded-md text-navy-800 hover:text-ocean-600 transition-all duration-200 hover:scale-105">
                  How It Works
                </Link>
                <a href="/bura-dashboard-final.html" className="px-4 py-2 rounded-md text-navy-800 hover:text-ocean-600 transition-all duration-200 hover:scale-105">
                  Dashboard
                </a>
              </nav>

              <div className="hidden md:flex items-center justify-end w-full space-x-4">
                {user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={profilePhotoUrl || ""} alt={user?.name || "User"} />
                          <AvatarFallback>{user?.name?.charAt(0) || user?.email?.charAt(0) || "U"}</AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none">{user.name}</p>
                          <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to={user.role === "admin" ? "/dashboard/admin" : `/dashboard/${user.role}`} className="cursor-pointer">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          Dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/profile" className="cursor-pointer">
                          <User className="mr-2 h-4 w-4" />
                          Profile
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-500 hover:text-red-600">
                        <LogOut className="mr-2 h-4 w-4" />
                        Log out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <>
                    <Link to="/login">
                      <Button variant="ghost" className="text-navy-800 rounded-xl h-9 px-4">Log In</Button>
                    </Link>
                    <Link to="/register">
                      <Button className="bg-[#2E5A88] hover:bg-[#254a70] rounded-xl h-9 px-4 text-white shadow-sm">Sign Up</Button>
                    </Link>
                  </>
                )}
              </div>

              <button
                className="md:hidden text-gray-700 p-2 justify-self-end col-start-3"
                onClick={toggleMobileMenu}
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      <div
        className={`fixed inset-0 z-[60] bg-black/30 transition-opacity duration-220 ease-out md:hidden ${
          isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={closeMobile}
      />

      {/* Mobile Drawer */}
      <div
        className={`fixed top-0 right-0 z-[70] h-full w-[85%] max-w-[360px] bg-white shadow-[-8px_0_30px_rgba(0,0,0,0.08)] transition-transform duration-[220ms] ease-out md:hidden flex flex-col ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <Link to="/" onClick={closeMobile} className="relative flex items-start">
            <img src={Logo} alt="BuraCrew" className="block h-[90px] w-auto absolute top-0 left-0 -translate-y-10" />
            <span className="block h-full w-[110px] opacity-0 pointer-events-none" />
          </Link>
          <button onClick={closeMobile} className="p-2 -mr-2 text-gray-500 hover:text-gray-800 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto">
          <ul className="py-2">
            {[
              { to: "/", label: "Home" },
              { to: "/charter-partners", label: "Charter Partners" },
              { to: "/how-it-works", label: "How It Works" },
            ].map((item) => (
              <li key={item.to}>
               <Link
                   to={item.to}
                   onClick={closeMobile}
                   className="block w-full px-5 py-4 text-[18px] font-medium text-navy-800 border-b border-[#EEF2F6] hover:bg-blue-50/30 active:bg-blue-100/30 transition-colors duration-150"
                 >
                   {item.label}
                 </Link>
              </li>
            ))}
            <li>
              <a
                href="/bura-dashboard-final.html"
                onClick={closeMobile}
                className="block w-full px-5 py-4 text-[18px] font-medium text-navy-800 border-b border-[#EEF2F6] hover:bg-blue-50/30 active:bg-blue-100/30 transition-colors duration-150"
              >
                Dashboard
              </a>
            </li>
          </ul>

          {user && (
            <ul className="border-t border-gray-200 py-2">
              <li>
               <Link
                   to={user.role === "admin" ? "/dashboard/admin" : `/dashboard/${user.role}`}
                   onClick={closeMobile}
                   className="block w-full px-5 py-4 text-[18px] font-medium text-navy-800 border-b border-[#EEF2F6] hover:bg-blue-50/30 active:bg-blue-100/30 transition-colors duration-150"
                 >
                   Dashboard
                 </Link>
               </li>
               <li>
                 <Link
                   to="/profile"
                   onClick={closeMobile}
                   className="block w-full px-5 py-4 text-[18px] font-medium text-navy-800 border-b border-[#EEF2F6] hover:bg-blue-50/30 active:bg-blue-100/30 transition-colors duration-150"
                 >
                   Profile
                 </Link>
               </li>
               <li>
                 <Link
                   to="/dashboard/settings"
                   onClick={closeMobile}
                   className="block w-full px-5 py-4 text-[18px] font-medium text-navy-800 border-b border-[#EEF2F6] hover:bg-blue-50/30 active:bg-blue-100/30 transition-colors duration-150"
                 >
                   Settings
                 </Link>
              </li>
            </ul>
          )}
        </nav>

        {/* Auth / Action Buttons */}
        <div className="border-t border-[#EEF2F6] px-5 py-6 space-y-3 pb-6">
          {user ? (
            <Button
              variant="destructive"
              className="w-full rounded-[12px] h-12 text-base font-semibold"
              onClick={() => {
                handleLogout();
                closeMobile();
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Log Out
            </Button>
          ) : (
            <>
              <Link to="/register" onClick={closeMobile} className="block">
                <Button className="w-full bg-[#2E5A88] hover:bg-[#254a70] rounded-[12px] h-12 text-base font-semibold text-white">
                  Sign Up
                </Button>
              </Link>
              <Link to="/login" onClick={closeMobile} className="block">
                <Button variant="outline" className="w-full rounded-[12px] h-12 text-base font-semibold border-[#D0D7E2]">
                  Log In
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Navbar;
