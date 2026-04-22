import { Power } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "@/hooks/useRedux";
import { baseApi } from "@/Redux/BaseApi";
import { useLogoutMutation } from "@/Redux/Features/user/user.api";
import { logout } from "@/store/Slices/AuthSlice/authSlice";

const Logout = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [userLogout, { isLoading: isLoggingOut }] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      const res = await userLogout().unwrap();

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      dispatch(logout());
      dispatch(baseApi.util.resetApiState());

      toast.success(res.message || "Logged out successfully!");
      navigate("/login");
    } catch (error: any) {
      console.error("Logout Error:", error);
      toast.error(error?.data?.message || "Logout failed. Please try again.");
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="group flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all duration-300 hover:border-red-500 hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
      <Power className="h-4 w-4 text-red-400 transition-colors duration-300 group-hover:text-white" />
    </button>
  );
};

export default Logout;
