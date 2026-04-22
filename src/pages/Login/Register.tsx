/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useRegisterCustomerMutation } from "@/Redux/Features/user/user.api";
import toast from "react-hot-toast";
import { Mail, Phone, User, Home, Building2, Map, Eye, EyeOff } from "lucide-react";

const Register: React.FC = () => {
  // Basic Info
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const navigate = useNavigate();

  // Shipping Address
  const [countryCode, setCountryCode] = useState<string>("+973");
  const [phone, setPhone] = useState<string>("");
  const [country, setCountry] = useState<string>("Bahrain");
  const [address, setAddress] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [state, setState] = useState<string>("");
  const [postalCode, setPostalCode] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [registerCustomer, { isLoading: loading }] = useRegisterCustomerMutation();

  // Country data for cities and states
  const countryData: {
    [key: string]: { cities: string[]; states: string[] };
  } = {
    Bahrain: {
      cities: ["Manama", "Riffa", "Muharraq", "Hamad Town", "Isa Town", "Sitra", "Budaiya", "Jidhafs", "Al-Malikiyah"],
      states: ["Capital", "Muharraq", "Northern", "Southern"]
    },
    "Saudi Arabia": {
      cities: ["Riyadh", "Jeddah", "Mecca", "Medina", "Dammam", "Khobar", "Dhahran", "Taif"],
      states: ["Riyadh", "Makkah", "Madinah", "Eastern Province", "Asir"]
    },
    UAE: {
      cities: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah"],
      states: ["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain"]
    },
    Kuwait: {
      cities: ["Kuwait City", "Hawalli", "Salmiya", "Farwaniya"],
      states: ["Capital", "Hawalli", "Farwaniya"]
    },
    Oman: {
      cities: ["Muscat", "Salalah", "Sohar", "Nizwa"],
      states: ["Muscat", "Dhofar", "Musandam"]
    },
    Qatar: {
      cities: ["Doha", "Al Rayyan", "Al Wakrah"],
      states: ["Doha", "Al Rayyan", "Al Wakrah"]
    }
  };

  const countryOptions = [
    { code: "+973", country: "Bahrain", flag: "🇧🇭" },
    { code: "+966", country: "Saudi Arabia", flag: "🇸🇦" },
    { code: "+971", country: "UAE", flag: "🇦🇪" },
    { code: "+965", country: "Kuwait", flag: "🇰🇼" },
    { code: "+968", country: "Oman", flag: "🇴🇲" },
    { code: "+974", country: "Qatar", flag: "🇶🇦" }
  ];

  const currentCountryData = countryData[country] || { cities: [], states: [] };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    // ── Validation ──────────────────────────────────────────────
    if (!name || !email || !password) {
      setError("Please fill in all fields");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (!phone || !country || !address || !city || !state || !postalCode) {
      setError("Please fill in all shipping address fields");
      return;
    }

    // ── Submit ──────────────────────────────────────────────────
    try {
      // .unwrap() returns LoginResponse on success, throws on error.
      const result = await registerCustomer({
        name,
        email,
        password,
        phone: `${countryCode} ${phone}`,
        country,
        address,
        city,
        state,
        postalCode,
      }).unwrap();

      // result = { success, message, data: { user, accessToken, refreshToken } }
      localStorage.setItem("token", result.data.accessToken);
      localStorage.setItem("user", JSON.stringify(result.data.user));

      toast.success("Registration successful! 🎉");
      navigate("/login", { replace: true, state: { email, registered: true } });
    } catch (err: any) {
      // RTK Query puts the server's JSON body in err.data on failure
      const serverMessage = err?.data?.message;
      setError(serverMessage || "Registration failed. Please try again.");
      toast.error(serverMessage || "Register Error");
    }
  };

  return (
    <div className="flex min-h-screen flex-row-reverse">
      {/* ── Form panel ──────────────────────────────────────── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="mb-1">
            <span className="text-gray-600">Already have an account? </span>
            <Link to="/login" className="text-blue-600 hover:underline">Login</Link>
          </div>
          <div className="mb-8">
            <span className="text-gray-600">Register as a Seller? </span>
            <Link to="/signup" className="text-blue-600 hover:underline">Seller Registration</Link>
          </div>

          <h2 className="text-xl font-bold mb-6 text-gray-900">Create Your Account</h2>

          <form onSubmit={handleSubmit}>
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            {/* ── Basic Info ────────────────────────────────── */}
            <div className="mb-5">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Enter your name"
                />
              </div>
            </div>

            <div className="mb-5">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div className="mb-5">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 pr-12"
                  placeholder="At least 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="mb-5">
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 pr-12"
                  placeholder="Retype password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* ── Divider ───────────────────────────────────── */}
            <div className="flex items-center my-6">
              <div className="flex-1 h-px bg-gray-200"></div>
              <span className="px-3 text-sm text-gray-500">Shipping Address</span>
              <div className="flex-1 h-px bg-gray-200"></div>
            </div>

            {/* ── Shipping Address ──────────────────────────── */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-24 px-3 py-3 border border-gray-300 rounded-lg outline-none appearance-none bg-white focus:ring-2 focus:ring-blue-600"
                >
                  {countryOptions.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.flag} {option.code}
                    </option>
                  ))}
                </select>
                <div className="flex-1 relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="XXXX XXXX"
                  />
                </div>
              </div>
            </div>

            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Country <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Map className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                <select
                  value={country}
                  onChange={(e) => {
                    setCountry(e.target.value);
                    setCity("");
                    setState("");
                  }}
                  className="w-full pl-10 px-4 py-3 border border-gray-300 rounded-lg outline-none appearance-none bg-white focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Bahrain">Bahrain</option>
                  <option value="Saudi Arabia">Saudi Arabia</option>
                  <option value="UAE">UAE</option>
                  <option value="Kuwait">Kuwait</option>
                  <option value="Oman">Oman</option>
                  <option value="Qatar">Qatar</option>
                </select>
              </div>
            </div>

            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Street Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Home className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full pl-10 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="Building 100, Road 200, Block 301"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full pl-10 px-4 py-3 border border-gray-300 rounded-lg outline-none appearance-none bg-white focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="">Select City</option>
                    {currentCountryData.cities.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State <span className="text-red-500">*</span>
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none appearance-none bg-white focus:ring-2 focus:ring-blue-600"
                >
                  <option value="">Select State</option>
                  {currentCountryData.states.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Postal Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="123"
              />
            </div>

            {/* ── Submit ────────────────────────────────────── */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-blue-600 text-white py-3 rounded-lg font-medium transition-colors cursor-pointer ${
                loading ? "opacity-70" : "hover:bg-blue-700"
              }`}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>
        </div>
      </div>

      {/* ── Image panel ─────────────────────────────────────── */}
      <div className="hidden lg:block lg:w-1/2 relative">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'linear-gradient(rgba(0,0,0,0.1), rgba(0,0,0,0.1))',
          }}
        >
          <img src="/login-img.png" alt="" className="w-full h-full" />
        </div>
      </div>
    </div>
  );
};

export default Register;