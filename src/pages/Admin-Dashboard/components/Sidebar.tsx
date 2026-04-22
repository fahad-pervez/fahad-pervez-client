import {
  FaTachometerAlt,
  FaHeart,
  FaCog,
  FaUser,
  FaClipboardList,
} from "react-icons/fa";
import { RiCoupon2Line } from "react-icons/ri";
import { TbReportSearch } from "react-icons/tb";
import { MdOutlinePayments } from "react-icons/md";
import { BiSupport } from "react-icons/bi";
import { AiOutlineFolderOpen } from "react-icons/ai";
import { Link, useLocation } from "react-router-dom";
import { IoAddCircleOutline } from "react-icons/io5";
import { Frame } from "lucide-react";

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon,
  label,
  active = false,
  onClick,
}) => (
  <div
    onClick={onClick}
    className={`flex items-center px-4 py-2 rounded-lg cursor-pointer transition-colors ${active
        ? "bg-blue-600 text-white"
        : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
      }`}
  >
    <div className="mr-3 text-lg">{icon}</div>
    <span className="text-sm font-medium line-clamp-1">{label}</span>
  </div>
);

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const location = useLocation();

  const routes = [
    { path: "/admin-dashboard", icon: <FaTachometerAlt />, label: "Dashboard" },
    { path: "/admin-dashboard/users", icon: <FaUser />, label: "Users" },
    {
      path: "/admin-dashboard/orders",
      icon: <FaClipboardList />,
      label: "Orders",
    },
    {
      label: "Add Category",
      path: "/admin-dashboard/add-category",
      icon: <IoAddCircleOutline />,
    },
    { path: "/admin-dashboard/product", icon: <FaHeart />, label: "Product" },
    { path: "/admin-dashboard/mark-product", icon: <FaHeart />, label: "Mark Product" },
    {
      path: "/admin-dashboard/sales-reports",
      icon: <TbReportSearch />,
      label: "Sales & Reports",
    },
    { path: "/admin-dashboard/cms", icon: <AiOutlineFolderOpen />, label: "CMS" },
    {
      path: "/admin-dashboard/payments",
      icon: <MdOutlinePayments />,
      label: "Payouts",
    },
    {
      path: "/admin-dashboard/partners",
      icon: <Frame />,
      label: "Partners",
    },
    {
      path: "/admin-dashboard/coupons",
      icon: <RiCoupon2Line />,
      label: "Coupons",
    },
    { path: "/admin-dashboard/support", icon: <BiSupport />, label: "Support" },
    { path: "/admin-dashboard/settings", icon: <FaCog />, label: "Settings" },
  ];

  return (
    <>
      {/* Overlay for Mobile */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-40 z-40 transition-opacity duration-300 md:hidden ${isOpen ? "opacity-100 visible" : "opacity-0 invisible"
          }`}
        onClick={onClose}
      ></div>

      {/* Sidebar */}
      <div
        className={`fixed md:static top-0 left-0 z-50 bg-white w-64 rounded-none md:rounded-lg shadow-md p-4 flex flex-col justify-between transform transition-transform duration-300 mt-12
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          h-screen md:h-auto overflow-y-auto
        `}
      >
        <nav className="flex flex-col gap-3 mt-2">
          {routes.map(({ path, icon, label }) => (
            <Link key={path} to={path}>
              <SidebarItem
                icon={icon}
                label={label}
                active={location.pathname === path}
                onClick={onClose} // closes sidebar on mobile when clicked
              />
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;
