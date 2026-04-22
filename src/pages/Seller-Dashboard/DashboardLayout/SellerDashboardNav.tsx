import { useState, useRef, useEffect } from "react";
import { FaBell, FaShoppingCart, FaBars, FaTimes } from "react-icons/fa";
import { Link, NavLink, useNavigate } from "react-router-dom";
import logo from "../../../assets/logo.png";
import { baseApi } from "@/Redux/BaseApi";
import { useGetMeQuery } from "@/Redux/Features/auth/auth.api";
import { Spinner } from "@/components/ui/spinner";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import { logout } from "@/store/Slices/AuthSlice/authSlice";
import { useLogoutMutation } from "@/Redux/Features/user/user.api";
import { toast } from "sonner";
import Logout from "@/components/Logout/Logout";

interface DashboardNavProps {
  onMenuToggle?: (open: boolean) => void;
}

const SellerDashboardNav: React.FC<DashboardNavProps> = ({ onMenuToggle }) => {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { data } = useGetMeQuery({});
  const cartItems = useAppSelector((state) => state.cart.items);
  const isAuthenticated = useAppSelector((state) => state?.auth?.isAuthenticated);
  
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  
  const [userLogout, { isLoading: isLoggingOut }] = useLogoutMutation();
  
  const user = data?.data;

  const handleToggle = () => {
    const newState = !menuOpen;
    setMenuOpen(newState);
    if (onMenuToggle) onMenuToggle(newState);
  };

  const handleLogout = async () => {
    try {
      const res = await userLogout().unwrap();
      
      // Dispatch logout to Redux immediately
      dispatch(logout());
      dispatch(baseApi.util.resetApiState());
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      
      // Close dropdown
      setDropdownOpen(false);
      
      // Show success message
      toast.success(res.message || "Logged out successfully.");
      
      // Navigate to home
      navigate("/");
    } catch (error: any) {
      console.error("Logout error:", error);
      toast.error(error?.data?.message || "Logout failed. Please try again.");
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Helper function to get dashboard label based on role
  const getDashboardLabel = () => {
    if (user?.role === "VENDOR") return "My Dashboard";
    return "My Account";
  };

  return (
    <div className="w-full bg-white shadow-sm flex items-center px-4 md:px-6 py-2 fixed top-0 left-0 z-50">
      {/* Left: Hamburger + Logo */}
      <div className="flex items-center space-x-3 w-64">
        {/* Hamburger Menu (Mobile Only) */}
        <button
          className="md:hidden text-gray-700 text-2xl focus:outline-none"
          onClick={handleToggle}
          aria-label="Toggle Menu"
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>

        {/* Logo */}
        <NavLink to="/">
          <img src={logo} alt="Logo" className="h-8 sm:h-10 w-auto" />
        </NavLink>
      </div>

      {/* Center: Notification + Cart (Always Visible) */}
      <div className="flex items-center justify-between w-full px-4 md:px-6">
        {isAuthenticated && user ? (
          <div className="flex items-center space-x-3 pl-4 relative" ref={dropdownRef}>
            <button onClick={() => setDropdownOpen(!dropdownOpen)}>
              <img
                src={
                  user.profileImage
                    ? user.profileImage
                    : "https://images.unsplash.com/photo-1499714608240-22fc6ad53fb2?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&w=76&q=80"
                }
                alt="User"
                className="w-9 h-9 md:w-10 md:h-10 rounded-full object-cover cursor-pointer"
              />
            </button>

            {/* Dropdown menu */}
            {dropdownOpen && (
              <div className="absolute top-12 right-0 w-56 bg-white border border-gray-100 rounded-lg shadow-lg z-50 animate-fadeIn">
                <ul className="py-2">
                  <li>
                    <Link
                      to={
                        user.role === "ADMIN"
                          ? "/admin-dashboard"
                          : user.role === "VENDOR"
                          ? "/seller-dashboard"
                          : user.role === "CUSTOMER"
                          ? "/buyer-dashboard"
                          : "/login"
                      }
                      className="block px-4 py-2 text-sm text-gray-800 hover:bg-gray-100 transition-colors"
                      onClick={() => setDropdownOpen(false)}
                    >
                      {getDashboardLabel()}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/customer-support"
                      className="block px-4 py-2 text-sm text-gray-800 hover:bg-gray-100 transition-colors"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Customer Support
                    </Link>
                  </li>
                  <li>
                    <button
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                    >
                      {isLoggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </li>
                </ul>
              </div>
            )}

            <div className="hidden sm:block">
              <p className="text-sm font-medium text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">{user.role}</p>
            </div>
          </div>
        ) : (
          <Spinner />
        )}
        <div className="flex items-center space-x-4 md:space-x-6">
          <FaBell className="text-gray-600 text-lg cursor-pointer" />
          <Link to="/my-cart">
            <div className="relative">
              <FaShoppingCart className="text-gray-600 text-lg cursor-pointer" />
              {cartItems?.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartItems.length}
                </span>
              )}
            </div>
          </Link>
          <Logout/>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboardNav;
