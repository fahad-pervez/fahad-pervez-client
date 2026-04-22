import { useAppDispatch } from '@/hooks/useRedux';
import { useLogInUserMutation } from '@/Redux/Features/auth/auth.api';
import { setUser } from '@/store/Slices/AuthSlice/authSlice';
import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, X } from 'lucide-react';
import { toast } from 'sonner';
import { HiEye, HiEyeOff } from 'react-icons/hi';

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const navigate = useNavigate();
  const dispatch = useAppDispatch(); 
  const [logInUser] = useLogInUserMutation();
  const location = useLocation();
  const passwordRef = useRef<HTMLInputElement>(null);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  useEffect(() => {
    if (location.state?.registered && location.state?.email) {
      setEmail(location.state.email);
      setRegistrationSuccess(true);
      
      // Focus password field after a short delay to ensure UI is ready
      const timer = setTimeout(() => {
        passwordRef.current?.focus();
      }, 500);

      // Hide message after 5 seconds
      const hideTimer = setTimeout(() => {
        setRegistrationSuccess(false);
      }, 5000);

      return () => {
        clearTimeout(timer);
        clearTimeout(hideTimer);
      };
    }
  }, [location.state]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const toastId = toast.loading("Signing you in....."); 
    try {
      const data = { email, password };
      const res = await logInUser(data).unwrap();
      
      if (res.success) {
        dispatch(setUser({ token: res.data.accessToken }));
        toast.success("Logged In Successfully", { id: toastId });
        
        // Get user role from the response
        const userRole = res.data.user?.role;
        
        // Redirect based on role
        if (userRole === "ADMIN") {
          navigate("/admin-dashboard");
        } else if (userRole === "VENDOR") {
          navigate("/seller-dashboard");
        } else if (userRole === "CUSTOMER") {
          navigate("/");
        } else {
          // Default fallback to homepage
          navigate("/");
        }
      } else {
        console.log(res);
      }
    } catch (error: any) {
      console.log(error);
      toast.error(error.data.message, { id: toastId });
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F1F5F8]">
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          {/* Register Link */}
          <div className="mb-4">
            <span className="text-gray-600">Don't have an account? </span>
            <NavLink to="/register" className="text-blue-600 hover:underline">
              Register
            </NavLink>
          </div>

          {/* Success Message Banner */}
          {registrationSuccess && (
            <div className="mb-6 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
                <div className="bg-emerald-500 rounded-full p-1 shrink-0">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-emerald-900">Registration Successful!</h3>
                  <p className="text-xs text-emerald-700">Please use your credentials to login.</p>
                </div>
                <button 
                  onClick={() => setRegistrationSuccess(false)}
                  className="ml-auto text-emerald-400 hover:text-emerald-600 transition"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin}>
            {/* Email Field */}
            <div className="mb-6">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none"
                placeholder="Enter email"
              />
            </div>

            {/* Password Field */}
            <div className="mb-4">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  ref={passwordRef}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none pr-10"
                  placeholder="Enter password"
                />
                {/* Eye Icon */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none cursor-pointer"
                >
                  {showPassword ? <HiEyeOff size={20} /> : <HiEye size={20} />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="remember" className="ml-2 text-sm text-gray-700">
                  Remember Me
                </label>
              </div>
              <a href="#" className="text-sm text-gray-700 hover:text-blue-600">
                Forget Password?
              </a>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="cursor-pointer w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-800 transition-colors"
            >
              Login
            </button>
          </form>
        </div>
      </div>

      {/* Right Side - Pharmacy Image */}
      <div className="hidden lg:block lg:w-1/2 relative">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.1), rgba(0,0,0,0.1))' }}
        >
          <img src="/login-img.png" alt="" className='w-full h-full' />
        </div>
      </div>
    </div>
  );
};

export default Login;