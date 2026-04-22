/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  CircleUserRound,
  HeartIcon,
  X,
  Menu,
  ChevronDown,
  LogIn,
} from "lucide-react";
import { FaShoppingCart } from "react-icons/fa";
import { toast } from "sonner";
import CommonWrapper from "@/common/CommonWrapper";
import GoogleTranslate from "@/common/GoogleTranslate";
import logo from "@/assets/logo.png";

import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import { baseApi } from "@/Redux/BaseApi";
import { logout } from "@/store/Slices/AuthSlice/authSlice";
import { useGetAllWishListQuery } from "@/Redux/Features/wishlist/wishlist.api";
import { useGetMeQuery } from "@/Redux/Features/auth/auth.api";
import { useLogoutMutation } from "@/Redux/Features/user/user.api";
import { useGetAllCategoriesQuery } from "@/Redux/Features/categories/categories.api";
import { useGetWalletBalanceQuery } from "@/Redux/Features/wallet/wallet.api";
import { useGetAllProductsQuery } from "@/Redux/Features/products/products.api";
import { useGetTopbarQuery } from "@/Redux/Features/cms/cmsApi";
import { TfiWallet } from "react-icons/tfi";

// Add this new component at the top of the file, after imports
const LocationDisplay = () => {
  const [userCountry, setUserCountry] = useState<string | null>(null);

  useEffect(() => {
    const country = localStorage.getItem("userCountry");
    setUserCountry(country);

    // Listen for storage changes
    const handleStorageChange = () => {
      const updatedCountry = localStorage.getItem("userCountry");
      setUserCountry(updatedCountry);
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleLocationClick = () => {
    localStorage.removeItem("userCountry");
    setUserCountry(null);
    window.location.reload(); // Reload to trigger location request again
  };

  return (
    <button
      onClick={handleLocationClick}
      className="flex items-center gap-1.5 px-3 py-1 text-xs hover:bg-white/10 rounded-lg transition-colors"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
      <span>{userCountry || "No location selected"}</span>
    </button>
  );
};
const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);

  const dispatch = useAppDispatch();

  // Get auth state from Redux - this updates immediately
  const authUser = useAppSelector((state) => state?.auth?.user);
  const isAuthenticated = useAppSelector(
    (state) => state?.auth?.isAuthenticated,
  );
  const role = authUser?.role;
  const cartItems = useAppSelector((state) => state.cart.items);
  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  // Only fetch user data if authenticated
  const { data: userData } = useGetMeQuery(
    {},
    {
      skip: !isAuthenticated,
    },
  );

  const { data: categoryData } = useGetAllCategoriesQuery({});
  const { data: wishlistProducts } = useGetAllWishListQuery(
    {},
    {
      skip: !isAuthenticated || role !== "CUSTOMER",
    },
  );
  const { data: walletData } = useGetWalletBalanceQuery(undefined, {
    skip: !isAuthenticated || role !== "CUSTOMER",
  });
  const { data: productsData } = useGetAllProductsQuery({});
  const { data: topbarData } = useGetTopbarQuery();

  const [userLogout, { isLoading: isLoggingOut }] = useLogoutMutation();

  // Use userData from API if available, otherwise show nothing
  const user = userData?.data;

  const moreMenuRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const balance = walletData?.data?.balance || 0.0;

  // Default topbar content
  const defaultTopbar = {
    backgroundColor: "#3B82F6",
    textColor: "#FFFFFF",
    content: "20% off Beauty, Bath & Personal Care",
  };

  const topbar = topbarData?.data || defaultTopbar;

  const handleUserLogout = async () => {
    try {
      const res = await userLogout().unwrap();

      // Dispatch logout to Redux immediately
      dispatch(logout());
      dispatch(baseApi.util.resetApiState());
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // Close all menus
      setMenuOpen(false);
      setSidebarOpen(false);

      // Show success message
      toast.success(res.message || "Logged out successfully.");

      // Navigate to home
      navigate("/");
    } catch (error: any) {
      console.error("Logout error:", error);
      toast.error(error?.data?.message || "Logout failed. Please try again.");
    }
  };

  // Search functionality
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered =
      productsData?.data?.filter(
        (product: any) =>
          product.productName?.toLowerCase().includes(query) ||
          product.description?.toLowerCase().includes(query) ||
          product.category?.categoryName?.toLowerCase().includes(query),
      ) || [];

    setSearchResults(filtered.slice(0, 8));
    setShowSearchResults(true);
  }, [searchQuery, productsData]);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchResultClick = (productId: string) => {
    navigate(`/product-details/${productId}`);
    setSearchQuery("");
    setShowSearchResults(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
      setShowSearchResults(false);
    }
  };

  // Split categories for desktop
  const [visibleCategories, setVisibleCategories] = useState<any[]>([]);
  const [overflowCategories, setOverflowCategories] = useState<any[]>([]);

  useEffect(() => {
    if (!categoryData?.data) return;

    const calculateVisibleCategories = () => {
      if (typeof window === "undefined") return;

      let maxVisible = 7;
      const width = window.innerWidth;

      if (width >= 1280) {
        maxVisible = 6;
      } else if (width >= 1150) {
        maxVisible = 5;
      } else if (width >= 1024) {
        maxVisible = 4;
      } else if (width >= 900) {
        maxVisible = 4;
      } else if (width >= 768) {
        maxVisible = 3;
      } else {
        maxVisible = 2;
      }

      setVisibleCategories(categoryData.data.slice(0, maxVisible));
      setOverflowCategories(categoryData.data.slice(maxVisible));
    };

    calculateVisibleCategories();

    window.addEventListener("resize", calculateVisibleCategories);
    return () =>
      window.removeEventListener("resize", calculateVisibleCategories);
  }, [categoryData]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(event.target as Node)
      ) {
        setMoreMenuOpen(false);
      }
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Helper function to get dashboard link based on role
  const getDashboardLink = () => {
    if (role === "ADMIN") return "/admin-dashboard";
    if (role === "VENDOR") return "/seller-dashboard";
    if (role === "CUSTOMER") return "/buyer-dashboard";
    return "/login";
  };

  // Helper function to get dashboard label based on role
  const getDashboardLabel = () => {
    if (role === "ADMIN" || role === "VENDOR") return "My Dashboard";
    return "My Account";
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-white shadow-md">
      {/* Top bar with dynamic content */}
      {/* Top bar with dynamic content */}
      <div
        className="text-white min-h-8 flex items-center"
        style={{
          backgroundColor: topbar.backgroundColor,
          color: topbar.textColor,
        }}
      >
        <CommonWrapper className="w-full">
          <div className="flex justify-between items-center px-4 py-1 text-sm">
            <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
              <div
                className="px-2 sm:px-3 md:px-4 py-1 rounded-full flex items-center gap-1 md:gap-2 font-medium text-[10px] sm:text-xs md:text-sm"
                style={{
                  backgroundColor: topbar.textColor,
                  color: topbar.backgroundColor,
                }}
              >
                <span className="hidden sm:inline">{topbar.content}</span>
                <span className="sm:hidden">
                  {topbar.content.substring(0, 15)}...
                </span>
                <span>›</span>
              </div>
              <LocationDisplay />
            </div>
            <GoogleTranslate />
          </div>
        </CommonWrapper>
      </div>

      <CommonWrapper>
        <div className="flex items-center justify-between px-4 py-2 md:py-3 min-h-[60px] md:min-h-[70px]">
          <Link
            to="/"
            className="transition-transform duration-300 hover:scale-105 shrink-0"
          >
            <img src={logo} alt="Logo" className="h-7 sm:h-8 md:h-10 w-auto" />
          </Link>

          <div
            className="relative hidden sm:flex w-full max-w-1/2 mx-auto"
            ref={searchRef}
          >
            <form onSubmit={handleSearchSubmit} className="w-full">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchQuery && setShowSearchResults(true)}
                className="w-full border border-gray-300 rounded-full py-2 pl-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="absolute right-4 top-1/2 -translate-y-1/2"
              >
                <Search
                  className="text-gray-500 cursor-pointer hover:text-blue-600 transition-colors"
                  size={20}
                />
              </button>
            </form>

            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-xl max-h-96 overflow-y-auto z-9999">
                <div className="py-2">
                  {searchResults.map((product: any) => (
                    <div
                      key={product._id}
                      onClick={() => handleSearchResultClick(product._id)}
                      className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <img
                        src={product.mainImageUrl || "/placeholder.png"}
                        alt={product.productName}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {product.productName}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {product.category?.categoryName}
                        </p>
                        <p className="text-sm font-semibold text-blue-600">
                          $
                          {product.specialPrice
                            ? product.specialPrice?.toFixed(2)
                            : product.pricePerUnit?.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showSearchResults && searchQuery && searchResults.length === 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-xl p-4 z-9999">
                <p className="text-sm text-gray-500 text-center">
                  No products found
                </p>
              </div>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-5">
            <Link to="/my-cart" className="relative group">
              <FaShoppingCart className="text-gray-700 size-5 cursor-pointer group-hover:scale-110 transition-transform" />
              {/* {cartItems?.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-semibold">
                  {cartItems.length}
                </span>
              )} */}
              {totalQuantity > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-semibold">
                  {totalQuantity}
                </span>
              )}
            </Link>

            {isAuthenticated && role === "CUSTOMER" && (
              <>
                <Link to="/buyer-dashboard/wishlist" className="relative group">
                  <HeartIcon className="text-gray-700 size-5 cursor-pointer group-hover:scale-110 transition-transform" />
                  {wishlistProducts?.data?.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-semibold">
                      {wishlistProducts.data.length}
                    </span>
                  )}
                </Link>

                <div className="flex items-center justify-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                  <TfiWallet className="text-gray-700 size-4" />
                  <span className="text-sm font-semibold text-gray-800">
                    BHD {balance.toFixed(2)}
                  </span>
                </div>
              </>
            )}

            {/* Desktop Profile Menu or Login Button */}
            {isAuthenticated && user ? (
              <div className="relative" ref={profileMenuRef}>
                <CircleUserRound
                  className="text-gray-700 size-6 cursor-pointer hover:scale-110 transition-transform"
                  onClick={() => setMenuOpen((prev) => !prev)}
                />
                {menuOpen && (
                  <div className="absolute right-0 mt-3 w-64 bg-white border border-gray-200 rounded-xl shadow-2xl z-9999 overflow-hidden">
                    <div className="px-4 py-3 bg-linear-to-r from-blue-50 to-purple-50 border-b border-gray-100">
                      <div className="flex items-center gap-3">
                        <img
                          src={user.profileImage}
                          alt=""
                          className="size-12 rounded-full object-cover border-2 border-white shadow"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {user.name}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {user.email}
                          </p>
                          {role && (
                            <span className="inline-block mt-1 text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full uppercase font-medium">
                              {role}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <ul className="py-1">
                      <li>
                        <Link
                          to={getDashboardLink()}
                          className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          onClick={() => setMenuOpen(false)}
                        >
                          {getDashboardLabel()}
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/customer-support"
                          className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          onClick={() => setMenuOpen(false)}
                        >
                          Customer Support
                        </Link>
                      </li>
                      <li>
                        <button
                          onClick={handleUserLogout}
                          disabled={isLoggingOut}
                          className="w-full cursor-pointer text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                        >
                          {isLoggingOut ? "Logging out..." : "Logout"}
                        </button>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <LogIn size={18} />
                <span>Login</span>
              </Link>
            )}
          </div>

          <button
            className="sm:hidden p-1"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="text-gray-700 size-6 hover:text-blue-600 transition-colors" />
          </button>
        </div>
      </CommonWrapper>

      <div className="bg-gray-50 border-t border-gray-200 hidden sm:block">
        <CommonWrapper>
          <div className="flex items-center justify-between gap-1">
            {visibleCategories.map((category: any) => (
              <Link
                key={category._id}
                to={`/shop?category=${category._id}`}
                className="px-4 py-3 text-sm text-gray-800 font-semibold hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all whitespace-nowrap"
              >
                {category.categoryName}
              </Link>
            ))}

            {overflowCategories.length > 0 && (
              <div className="relative" ref={moreMenuRef}>
                <button
                  onClick={() => setMoreMenuOpen(!moreMenuOpen)}
                  className="flex items-center gap-1 px-4 py-3 text-sm text-gray-800 font-semibold hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                >
                  More
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${moreMenuOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {moreMenuOpen && (
                  <div className="absolute left-0 mt-1 w-56 bg-white border border-gray-200 rounded-xl shadow-2xl max-h-80 overflow-y-auto z-9999">
                    <div className="py-1">
                      {overflowCategories.map((category: any) => (
                        <Link
                          key={category._id}
                          to={`/shop?category=${category._id}`}
                          className="block px-4 py-2.5 text-sm text-gray-800 font-semibold hover:bg-blue-50 hover:text-blue-600 transition-colors"
                          onClick={() => setMoreMenuOpen(false)}
                        >
                          {category.categoryName}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </CommonWrapper>
      </div>

      {/* Mobile Sidebar */}
      <div
        className={`fixed top-0 left-0 w-80 sm:w-96 h-full bg-white shadow-2xl z-9999 transform transition-transform duration-300 ease-in-out ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="h-full flex flex-col">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3 flex-1">
                <img
                  src={user.profileImage}
                  alt=""
                  className="w-12 h-12 rounded-full object-cover border-2 border-blue-500"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  {role && (
                    <span className="inline-block mt-1 text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full uppercase font-medium">
                      {role}
                    </span>
                  )}
                  {role === "CUSTOMER" && (
                    <div className="flex items-center justify-start gap-1.5 bg-gray-50 px-2 py-1 rounded-lg mt-1">
                      <TfiWallet className="text-gray-700 size-4" />
                      <span className="text-xs font-semibold text-gray-800">
                        BHD {balance.toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                onClick={() => setSidebarOpen(false)}
              >
                <LogIn size={18} />
                <span>Login</span>
              </Link>
            )}
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors ml-2"
            >
              <X size={24} />
            </button>
          </div>

          {/* Sidebar Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-4 border-b border-gray-200">
              <form onSubmit={handleSearchSubmit}>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                  <button
                    type="submit"
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                  >
                    <Search className="text-gray-400" size={18} />
                  </button>
                </div>
              </form>
            </div>

            <div className="p-4 border-b border-gray-200">
              <button
                onClick={() => setCatOpen(!catOpen)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <span className="text-sm font-semibold text-gray-900">
                  Categories
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-gray-600 transition-transform ${catOpen ? "rotate-180" : ""}`}
                />
              </button>
              {catOpen && (
                <div className="mt-2 space-y-1 max-h-96 overflow-y-auto">
                  {categoryData?.data?.map((category: any) => (
                    <Link
                      key={category._id}
                      to={`/shop?category=${category._id}`}
                      className="block px-3 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
                      onClick={() => setSidebarOpen(false)}
                    >
                      {category.categoryName}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 space-y-1 border-b border-gray-200">
              <Link
                to="/my-cart"
                className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
                onClick={() => setSidebarOpen(false)}
              >
                <div className="flex items-center gap-3">
                  <FaShoppingCart className="text-gray-600" size={18} />
                  <span className="text-sm font-medium text-gray-700">
                    Shopping Cart
                  </span>
                </div>
                {/* {cartItems?.length > 0 && (
                  <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full font-semibold">
                    {cartItems.length}
                  </span>
                )} */}
                {totalQuantity > 0 && (
                  <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-semibold">
                    {totalQuantity}
                  </span>
                )}
              </Link>

              {isAuthenticated && role === "CUSTOMER" && (
                <Link
                  to="/buyer-dashboard/wishlist"
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
                  onClick={() => setSidebarOpen(false)}
                >
                  <div className="flex items-center gap-3">
                    <HeartIcon className="text-gray-600 cursor-pointer" size={18} />
                    <span className="text-sm font-medium text-gray-700">
                      Wishlist
                    </span>
                  </div>
                  {wishlistProducts?.data?.length > 0 && (
                    <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full font-semibold">
                      {wishlistProducts.data.length}
                    </span>
                  )}
                </Link>
              )}

              {isAuthenticated && user && (
                <>
                  <Link
                    to={getDashboardLink()}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
                    onClick={() => setSidebarOpen(false)}
                  >
                    <CircleUserRound className="text-gray-600" size={18} />
                    <span className="text-sm font-medium text-gray-700">
                      {getDashboardLabel()}
                    </span>
                  </Link>

                  <Link
                    to="/customer-support"
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-100 transition-colors"
                    onClick={() => setSidebarOpen(false)}
                  >
                    <span className="text-sm font-medium text-gray-700">
                      Customer Support
                    </span>
                  </Link>

                  <button
                    onClick={handleUserLogout}
                    disabled={isLoggingOut}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors disabled:opacity-50"
                  >
                    <span className="text-sm font-medium">
                      {isLoggingOut ? "Logging out..." : "Logout"}
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-9998 transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </nav>
  );
};

export default Navbar;
