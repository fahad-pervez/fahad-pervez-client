// BasicInfo.tsx - Updated with data passing
import Button from "@/components/Button/Button";
import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
import Progressbar from "../Progressbar/ProgressBar";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

interface BasicInfoProps {
  onNext: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => void;
  initialData?: {
    name: string;
    email: string;
    phone: string;
    password: string;
  };
}

const BasicInfo: React.FC<BasicInfoProps> = ({ onNext, initialData }) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    password: initialData?.password || "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handlePhoneChange = (value: string | undefined) => {
    setFormData((prev) => ({ ...prev, phone: value || "" }));
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: "" }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid e-mail";
    }
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onNext({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center pt-5 pb-5">
      <div className="bg-white border border-gray-100 rounded-lg shadow-sm w-full max-w-6xl p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">REGISTER AS A SELLER</h1>
        <p className="text-gray-600 text-sm mb-6">
          Register your vendor account by filling out the information below.
        </p>

        <Progressbar
          steps={[
            { number: 1, label: "Basic Info" },
            { number: 2, label: "Business Info" },
            { number: 3, label: "Product Info" },
            { number: 4, label: "Shipping Info" },
            { number: 5, label: "Payment Info" },
            { number: 6, label: "Contract" },
          ]}
          currentStep={1}
        />

        <p className="text-sm text-gray-600 mb-6">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 hover:underline">
            Log In
          </Link>
        </p>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Your Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={`w-full px-4 py-2.5 border ${
              errors.name ? "border-red-500" : "border-gray-300"
            } rounded-md`}
            placeholder="Enter your name"
          />
          {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`w-full px-4 py-2.5 border ${
              errors.email ? "border-red-500" : "border-gray-300"
            } rounded-md`}
            placeholder="Enter your e-mail"
          />
          {errors.email && <p className="text-red-500 text-xs">{errors.email}</p>}
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <div
            className={`rounded-md border transition focus-within:ring-2 focus-within:ring-blue-500 ${
              errors.phone ? "border-red-500" : "border-gray-300 pr-2"
            }`}
          >
            <PhoneInput
              country="bh"
              value={formData.phone}
              onChange={handlePhoneChange}
              enableSearch
              autoFormat
              inputClass="!w-full !h-11 !border-none !rounded-md !pl-14 !text-sm focus:!outline-none"
              containerClass="!w-full"
              buttonClass="!h-11 !border-none !rounded-l-md"
            />
          </div>
          {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 border ${
                errors.password ? "border-red-500" : "border-gray-300"
              } rounded-md pr-12`}
              placeholder="Type password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.password && <p className="text-red-500 text-xs">{errors.password}</p>}
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Confirm Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 border ${
                errors.confirmPassword ? "border-red-500" : "border-gray-300"
              } rounded-md pr-12`}
              placeholder="Retype password"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
            >
              {showConfirmPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-red-500 text-xs">{errors.confirmPassword}</p>
          )}
        </div>

        <Button
          onClick={handleSubmit}
          className="w-full hover:bg-blue-700 text-white font-medium py-3 rounded-md cursor-pointer"
        >
          Save & Continue
        </Button>
      </div>
    </div>
  );
};

export default BasicInfo;