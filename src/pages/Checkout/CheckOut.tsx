// src/pages/Checkout/CompleteCheckout.tsx
import React, { useState, useEffect, useRef } from "react";
import { CheckCircle, CreditCard, Lock, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "@/hooks/useRedux";
import {
  useCreateOrderMutation,
  useHandleOrderPaymentCallbackMutation,
} from "@/Redux/Features/Order/Order.api";
import { useGetWalletBalanceQuery } from "@/Redux/Features/wallet/wallet.api";
import { useGetMeQuery } from "@/Redux/Features/auth/auth.api";
import { useCalculateShippingMutation } from "@/Redux/Features/shipping/shipping.api";
import ShippingInformationForm from "./components/ShippingInformationForm";
import ShippingMethodSelector from "./components/ShippingMethodSelector";
import PaymentMethodSelector from "./components/PaymentMethodSelector";
import OrderSummary from "./components/OrderSummary";
import PaymentSkeleton from "./components/PaymentSkeleton";

declare global {
  interface Window {
    Checkout: any;
    afsErrorCallback: (error: any) => void;
    afsCancelCallback: () => void;
    afsCompleteCallback: (resultIndicator: string) => void;
  }
}

interface ShippingRate {
  provider: "aramex";
  name: string;
  logo: string;
  price: number;
  currency: string;
  deliveryDays: string;
  description: string;
  serviceType: string;
  chargeableWeight?: number;
  providerId?: string;
  vendors?: any[];
}

// Currency conversion rates (update these periodically or fetch from API)
const CURRENCY_RATES: { [key: string]: number } = {
  BHD: 1, // Base currency
  SAR: 9.95, // 1 BHD = 9.95 SAR
  AED: 13.75, // 1 BHD = 13.75 AED
  KWD: 0.81, // 1 BHD = 0.81 KWD
  OMR: 1.02, // 1 BHD = 1.02 OMR
  QAR: 9.66, // 1 BHD = 9.66 QAR
  BDT: 291.5, // 1 BHD = 291.5 BDT
};

// Get target currency based on country
const getCurrencyForCountry = (country: string): string => {
  const currencyMap: { [key: string]: string } = {
    Bahrain: "BHD",
    "Saudi Arabia": "SAR",
    UAE: "AED",
    "United Arab Emirates": "AED",
    Kuwait: "KWD",
    Oman: "OMR",
    Qatar: "QAR",
    Bangladesh: "BDT",
  };
  return currencyMap[country] || "BHD";
};

// Convert price from one currency to another
const convertCurrency = (
  amount: number,
  fromCurrency: string,
  toCurrency: string,
): number => {
  if (fromCurrency === toCurrency) return amount;

  // Convert to BHD first (base currency)
  const amountInBHD = amount / CURRENCY_RATES[fromCurrency];

  // Then convert to target currency
  return amountInBHD * CURRENCY_RATES[toCurrency];
};

// ---------------------------------------------------------------------------
// Helper: splits a phone string like "+973 45454541111" → { countryCode, phone }
// ---------------------------------------------------------------------------
const parsePhone = (
  rawPhone: string,
): { countryCode: string; phone: string } => {
  if (!rawPhone) return { countryCode: "+973", phone: "" };

  const trimmed = rawPhone.trim();
  // Match an optional "+" followed by 1-4 digits, then optional whitespace, then the rest
  const match = trimmed.match(/^(\+?\d{1,4})\s+(.+)$/);
  if (match) {
    const code = match[1].startsWith("+") ? match[1] : `+${match[1]}`;
    return { countryCode: code, phone: match[2] };
  }
  // No space found — treat the whole string as the local number
  return { countryCode: "+973", phone: trimmed };
};

const CompleteCheckout = () => {
  const navigate = useNavigate();
  const { data: userProfileData } = useGetMeQuery({});
  console.log(userProfileData);
  const cartItems = useAppSelector((state) => state.cart.items);

  const [createOrder, { isLoading: isCreatingOrder }] =
    useCreateOrderMutation();
  const [handlePaymentCallback] = useHandleOrderPaymentCallbackMutation();
  const {
    data: walletData,
    isLoading: isLoadingWallet,
    refetch: refetchWallet,
  } = useGetWalletBalanceQuery();

  // RTK Query mutation for shipping calculation
  const [calculateShipping, { isLoading: loadingRates, error: _ratesError }] =
    useCalculateShippingMutation();

  const url = import.meta.env.VITE_BASE_API;

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    countryCode: "+973",
    phone: "",
    country: "Bahrain",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    remarks: "",
    paymentMethod: "GATEWAY" as "WALLET" | "GATEWAY",
  });
  const [formErrors, setFormErrors] = useState<any>({});
  const [useSavedAddress, setUseSavedAddress] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);

  const [shippingRates, setShippingRates] = useState<ShippingRate[]>([]);
  const [selectedShipping, setSelectedShipping] = useState<ShippingRate | null>(
    null,
  );
  const [ratesErrorMessage, setRatesErrorMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [hasSufficientBalance, setHasSufficientBalance] = useState(false);

  const sessionRef = useRef<{
    sessionId: string;
    successIndicator: string;
    orderId: string;
    amount: number;
    currency: string;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isProcessingRef = useRef(false);

  const [shippingFormVisible, setShippingFormVisible] = useState(true);
  const [useExistingAddress, setUseExistingAddress] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate("/my-cart");
    }
  }, [cartItems, navigate]);

  // ---------------------------------------------------------------------------
  // Load shipping address: API profile first, then localStorage fallback.
  //
  // Actual API shape (data.shippingAddress):
  //   { phone, country, address, city, state, postalCode }
  //   • phone      → "+973 45454541111"   (code + number in one string)
  //   • postalCode → mapped to zipCode
  //   • name / email live on data itself, NOT inside shippingAddress
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const loadAddressData = async () => {
      try {
        if (userProfileData?.data) {
          const shipping = userProfileData.data.shippingAddress;

          if (shipping) {
            console.log("📍 Loading address from user profile API:", shipping);

            // phone comes as "+973 45454541111" — split into code & local number
            const { countryCode: parsedCode, phone: parsedPhone } = parsePhone(
              shipping.phone,
            );

            const addressFromProfile = {
              fullName: userProfileData.data.name || formData.fullName, // name is on data, not shippingAddress
              email: userProfileData.data.email || formData.email, // same here
              countryCode: parsedCode,
              phone: parsedPhone,
              country: shipping.country || formData.country,
              address: shipping.address || formData.address, // field is "address", not "addressSpecific"
              city: shipping.city || formData.city,
              state: shipping.state || formData.state,
              zipCode: shipping.postalCode || formData.zipCode, // field is "postalCode", not "postCode" / "zipCode"
            };

            setFormData((prev) => ({ ...prev, ...addressFromProfile }));
            setUseExistingAddress(true);
            setShippingFormVisible(false);

            // Cache to localStorage for offline fallback
            const profileAddressForStorage = {
              id: Date.now().toString(),
              ...addressFromProfile,
              timestamp: new Date().toISOString(),
              isDefault: true,
              source: "profile",
            };
            localStorage.setItem(
              "savedShippingAddresses",
              JSON.stringify([profileAddressForStorage]),
            );
            setSavedAddresses([profileAddressForStorage]);
            return; // done — no need to check localStorage
          }
        }

        // Priority 2: Fall back to localStorage cache
        const savedAddressesData = localStorage.getItem(
          "savedShippingAddresses",
        );
        if (savedAddressesData) {
          try {
            const addresses = JSON.parse(savedAddressesData);
            setSavedAddresses(addresses);

            if (userProfileData?.data && addresses.length > 0) {
              const lastAddress = addresses[addresses.length - 1];
              console.log(
                "📍 Loading address from localStorage cache:",
                lastAddress,
              );

              setFormData((prev) => ({
                ...prev,
                fullName:
                  lastAddress.fullName ||
                  userProfileData.data.name ||
                  prev.fullName,
                email:
                  lastAddress.email || userProfileData.data.email || prev.email,
                countryCode: lastAddress.countryCode || prev.countryCode,
                phone: lastAddress.phone || prev.phone,
                country: lastAddress.country || prev.country,
                address: lastAddress.address || prev.address,
                city: lastAddress.city || prev.city,
                state: lastAddress.state || prev.state,
                zipCode: lastAddress.zipCode || prev.zipCode,
              }));
              setUseExistingAddress(true);
              setShippingFormVisible(false);
            }
          } catch (e) {
            console.error("Error parsing localStorage addresses:", e);
          }
        }
      } catch (error) {
        console.error("Error loading address data:", error);
      }
    };

    loadAddressData();
  }, [userProfileData]); // re-run when profile data arrives

  // Get the target currency based on selected country
  const targetCurrency = getCurrencyForCountry(formData.country);
  const baseCurrency = cartItems[0]?.currency || "BHD";

  // Convert cart totals to target currency
  const subtotalInBaseCurrency = cartItems.reduce(
    (sum, item) => sum + (item.totalPrice || 0),
    0,
  );
  const subtotal = convertCurrency(
    subtotalInBaseCurrency,
    baseCurrency,
    targetCurrency,
  );

  const shippingFee = selectedShipping?.price
    ? parseFloat(String(selectedShipping.price))
    : 0;
  const tax = 0;
  const total = Number((subtotal + shippingFee + tax).toFixed(2));

  console.log("💵 Order Total Calculation:", {
    subtotalInBaseCurrency,
    baseCurrency,
    targetCurrency,
    convertedSubtotal: subtotal,
    shippingFeeValue: selectedShipping?.price,
    shippingFeeTypeof: typeof selectedShipping?.price,
    parsedShippingFee: shippingFee,
    tax,
    total,
    totalTypeof: typeof total,
  });

  // Calculate shipping rates using RTK Query
  const calculateShippingRates = async () => {
    if (
      !formData.city ||
      !formData.country ||
      !formData.address ||
      !formData.zipCode
    ) {
      setRatesErrorMessage(
        "Please fill in all shipping details (address, city, postal code) to calculate rates",
      );
      return;
    }

    if (cartItems.length === 0) {
      setRatesErrorMessage("No items in cart");
      return;
    }

    setRatesErrorMessage("");
    setShippingRates([]);
    setSelectedShipping(null);

    try {
      // Get target currency based on selected country
      const currentTargetCurrency = getCurrencyForCountry(formData.country);

      const result = await calculateShipping({
        cartItems: cartItems.map((item) => ({
          id: item.id,
          weight: item.weight || 1,
          length: item.length || 10,
          width: item.width || 10,
          height: item.height || 10,
        })),
        destinationCity: formData.city,
        destinationCountry: formData.country,
        destinationAddress: formData.address,
        destinationPostCode: formData.zipCode,
      }).unwrap();

      console.log("🔍 RAW API Response:", JSON.stringify(result, null, 2));
      console.log("Target Currency:", currentTargetCurrency);

      // Handle the new multi-vendor response structure
      // Check if vendors array exists at top level OR in result.data
      if (
        (result?.vendors && Array.isArray(result.vendors)) ||
        (result?.data?.vendors && Array.isArray(result.data.vendors))
      ) {
        // NEW MULTI-VENDOR FORMAT (can be at top level or in result.data)
        const responseData = result.vendors ? result : result.data;
        const sourceCurrency = responseData.currency || "BHD";

        console.log("📋 Raw Vendor Data:", responseData.vendors);
        console.log(
          "📋 Total Shipping Cost from API:",
          responseData.totalShippingCost,
        );

        // Convert vendor prices and ensure they're numbers
        const convertedVendors = responseData.vendors.map((vendor: any) => {
          const rawPrice = Number(vendor.price) || 0;
          const convertedPrice = convertCurrency(
            rawPrice,
            sourceCurrency,
            currentTargetCurrency,
          );

          console.log(
            `Vendor ${vendor.vendorName}: ${rawPrice} ${sourceCurrency} → ${convertedPrice} ${currentTargetCurrency}`,
          );

          return {
            ...vendor,
            price: Number(convertedPrice) || 0,
            currency: currentTargetCurrency,
          };
        });

        // Use totalShippingCost from API if available, otherwise calculate from vendors
        let totalPrice = 0;
        if (
          responseData.totalShippingCost !== undefined &&
          responseData.totalShippingCost !== null
        ) {
          // Use the total from API and convert it
          const apiTotal = Number(responseData.totalShippingCost) || 0;
          totalPrice = convertCurrency(
            apiTotal,
            sourceCurrency,
            currentTargetCurrency,
          );
          console.log(
            `Using API totalShippingCost: ${apiTotal} ${sourceCurrency} → ${totalPrice} ${currentTargetCurrency}`,
          );
        } else {
          // Calculate from vendors
          totalPrice = convertedVendors.reduce((sum: number, vendor: any) => {
            const price = Number(vendor.price) || 0;
            console.log(`Adding ${price} to sum, current sum: ${sum}`);
            return Number(sum) + Number(price);
          }, 0);
          console.log(`Calculated from vendors: ${totalPrice}`);
        }

        console.log("💰 FINAL Price Calculation:", {
          originalTotal: responseData.totalShippingCost,
          sourceCurrency,
          targetCurrency: currentTargetCurrency,
          vendorPrices: convertedVendors.map((v: any) => ({
            name: v.vendorName,
            price: v.price,
          })),
          calculatedTotal: totalPrice,
          finalPrice: Number(totalPrice.toFixed(2)),
        });

        const aggregatedRate: ShippingRate = {
          provider: "aramex",
          name:
            responseData.vendorCount > 1
              ? `Aramex - ${responseData.vendorCount} Vendors`
              : "Aramex",
          logo: "📦",
          price: Number(totalPrice.toFixed(2)),
          currency: currentTargetCurrency,
          deliveryDays:
            responseData.vendorCount === 1
              ? String(responseData.vendors[0].deliveryDays || "2-6")
              : "2-6",
          description:
            responseData.vendorCount > 1
              ? `Shipping from ${responseData.vendorCount} different vendors`
              : responseData.vendors[0].description || "Express Shipping",
          serviceType:
            responseData.vendorCount > 1
              ? "Multi-Vendor Express"
              : responseData.vendors[0].serviceType || "Express",
          chargeableWeight: responseData.vendors.reduce(
            (sum: number, v: any) => sum + (Number(v.chargeableWeight) || 0),
            0,
          ),
          providerId: "aramex-multivendor",
          vendors: convertedVendors,
        };

        console.log(
          "✅ FINAL Aggregated Rate:",
          JSON.stringify(aggregatedRate, null, 2),
        );

        setShippingRates([aggregatedRate]);
        setSelectedShipping(aggregatedRate);
        setRatesErrorMessage("");
      } else if (result?.data?.price) {
        // OLD SINGLE VENDOR FORMAT (backwards compatibility)
        const sourceCurrency = result.data.currency || "BHD";
        const convertedRate = {
          ...result.data,
          price: convertCurrency(
            result.data.price,
            sourceCurrency,
            currentTargetCurrency,
          ),
          currency: currentTargetCurrency,
        };

        setShippingRates([convertedRate as ShippingRate]);
        setSelectedShipping(convertedRate as ShippingRate);
        setRatesErrorMessage("");

        console.log(
          "✅ Single vendor shipping rate set (converted):",
          convertedRate,
        );
      } else if (result?.price) {
        // DIRECT RATE OBJECT (old format)
        const sourceCurrency = result.currency || "BHD";
        const convertedRate = {
          ...result,
          price: convertCurrency(
            result.price,
            sourceCurrency,
            currentTargetCurrency,
          ),
          currency: currentTargetCurrency,
        };

        setShippingRates([convertedRate as unknown as ShippingRate]);
        setSelectedShipping(convertedRate as unknown as ShippingRate);
        setRatesErrorMessage("");

        console.log("✅ Direct shipping rate set (converted):", convertedRate);
      }
    } catch (error: any) {
      console.error("Shipping calculation error:", error);
      setRatesErrorMessage(
        error?.data?.error ||
          error?.message ||
          "Failed to calculate shipping rates. Please ensure all shipping details are correct.",
      );
    }
  };

  // Auto-calculate rates when shipping details change (only if all required fields are filled)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (
        formData.city &&
        formData.country &&
        formData.address &&
        formData.zipCode &&
        cartItems.length > 0
      ) {
        calculateShippingRates();
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [
    formData.city,
    formData.country,
    formData.address,
    formData.zipCode,
    cartItems,
  ]);

  // Check wallet balance - FIXED VERSION
  useEffect(() => {
    const checkWalletBalance = async () => {
      if (formData.paymentMethod === "WALLET" && total > 0) {
        await refetchWallet();
        const currentBalance = walletData?.data?.balance || 0;

        // Convert wallet balance to target currency for comparison
        const walletBalanceInTargetCurrency = convertCurrency(
          currentBalance,
          "BHD",
          targetCurrency,
        );

        console.log("Checking balance:", {
          walletBalance: currentBalance,
          walletInTargetCurrency: walletBalanceInTargetCurrency,
          total,
          targetCurrency,
          hasSufficient: walletBalanceInTargetCurrency >= total,
        });

        if (walletBalanceInTargetCurrency >= total) {
          setHasSufficientBalance(true);
          setError("");
        } else {
          setHasSufficientBalance(false);
          setError(
            `Insufficient wallet balance. You have ${walletBalanceInTargetCurrency.toFixed(2)} ${targetCurrency} but need ${total.toFixed(2)} ${targetCurrency}`,
          );
        }
      } else {
        setHasSufficientBalance(true);
        setError("");
      }
    };

    checkWalletBalance();
  }, [
    total,
    formData.paymentMethod,
    walletData,
    refetchWallet,
    targetCurrency,
  ]);

  // Load payment gateway script
  useEffect(() => {
    if (formData.paymentMethod !== "GATEWAY") {
      setScriptLoaded(true);
      return;
    }

    const existingScript = document.querySelector(
      'script[src*="checkout.min.js"]',
    );
    if (existingScript) {
      setScriptLoaded(true);
      return;
    }

    const script = document.createElement("script");
    script.src =
      "https://afs.gateway.mastercard.com/static/checkout/checkout.min.js";
    script.async = true;
    script.setAttribute("data-error", "afsErrorCallback");
    script.setAttribute("data-cancel", "afsCancelCallback");
    script.setAttribute("data-complete", "afsCompleteCallback");

    script.onload = () => setScriptLoaded(true);
    script.onerror = () => setError("Failed to load payment gateway");

    document.body.appendChild(script);

    window.afsErrorCallback = (_error: any) => {
      setError("Payment failed. Please try again.");
      setLoading(false);
      isProcessingRef.current = false;
    };

    window.afsCancelCallback = () => {
      setError("Payment was cancelled.");
      setLoading(false);
      isProcessingRef.current = false;
    };

    window.afsCompleteCallback = (resultIndicator: string) => {
      const session = sessionRef.current;
      if (!session || isProcessingRef.current) return;

      if (resultIndicator === session.successIndicator) {
        updateOrderAfterPayment(session.orderId, resultIndicator);
      } else {
        setError("Payment verification failed.");
        setLoading(false);
        isProcessingRef.current = false;
      }
    };

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, [formData.paymentMethod]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev: any) => ({ ...prev, [name]: "" }));
    }
  };

  const handlePaymentMethodChange = (method: "WALLET" | "GATEWAY") => {
    setFormData((prev) => ({ ...prev, paymentMethod: method }));
    setError("");
  };

  const validateForm = () => {
    const errors: any = {};
    if (!formData.fullName.trim()) errors.fullName = "Full name is required";
    if (!formData.email.trim()) errors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      errors.email = "Invalid email format";
    if (!formData.phone.trim()) errors.phone = "Phone number is required";
    if (!formData.country.trim()) errors.country = "Country is required";
    if (!formData.address.trim()) errors.address = "Address is required";
    if (!formData.city.trim()) errors.city = "City is required";
    if (!formData.state.trim()) errors.state = "State is required";
    if (!formData.zipCode.trim()) errors.zipCode = "Postal code is required";
    if (!selectedShipping) errors.shipping = "Please select a shipping method";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm() || isProcessingRef.current) return;

    setError("");
    setOrderPlaced(true);
    setLoading(true);

    // Save address to localStorage if user is logged in
    if (userProfileData?.data?.id) {
      try {
        const currentAddresses = savedAddresses || [];
        const newAddress = {
          id: Date.now().toString(),
          fullName: formData.fullName,
          email: formData.email,
          countryCode: formData.countryCode,
          phone: formData.phone,
          country: formData.country,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          timestamp: new Date().toISOString(),
          source: "checkout", // Track where address came from
        };

        // Check if this address already exists
        const addressExists = currentAddresses.some(
          (addr) =>
            addr.address === newAddress.address &&
            addr.city === newAddress.city &&
            addr.zipCode === newAddress.zipCode,
        );

        if (!addressExists) {
          const updatedAddresses = [...currentAddresses, newAddress];
          localStorage.setItem(
            "savedShippingAddresses",
            JSON.stringify(updatedAddresses),
          );
          setSavedAddresses(updatedAddresses);

          console.log("💾 Address saved to localStorage as backup cache");

          // TODO: In the future, also sync address to backend via API
          // await updateUserAddress(newAddress) - This would keep profile address in sync
        }
      } catch (e) {
        console.error("Error saving address:", e);
      }
    }

    // Validate wallet balance for wallet payments
    if (formData.paymentMethod === "WALLET") {
      await refetchWallet();
      const currentBalance = walletData?.data?.balance || 0;
      const walletBalanceInTargetCurrency = convertCurrency(
        currentBalance,
        "BHD",
        targetCurrency,
      );

      console.log("Final balance check before order:", {
        walletBalance: currentBalance,
        walletInTargetCurrency: walletBalanceInTargetCurrency,
        total,
        targetCurrency,
      });

      if (walletBalanceInTargetCurrency < total) {
        setError(
          `Insufficient wallet balance. You have ${walletBalanceInTargetCurrency.toFixed(2)} ${targetCurrency} but need ${total.toFixed(2)} ${targetCurrency}`,
        );
        setHasSufficientBalance(false);
        setOrderPlaced(false);
        setLoading(false);
        return;
      }
    }

    if (!selectedShipping) {
      setError("Please select a shipping method");
      setOrderPlaced(false);
      setLoading(false);
      return;
    }

    setPaymentSuccess(false);
    isProcessingRef.current = true;
    sessionRef.current = null;

    try {
      const orderData = {
        fullName: formData.fullName,
        mobileNumber: `${formData.countryCode}${formData.phone}`,
        country: formData.country,
        addressSpecific: formData.address,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        products: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        shippingMethodId: selectedShipping.providerId || "aramex-multivendor",
        shippingProvider: selectedShipping.provider || "aramex",
        shippingProviderId: selectedShipping.providerId || "aramex-multivendor",
        totalPrice: subtotal,
        shippingFee: shippingFee,
        discount: 0,
        tax: tax,
        baseCurrency: targetCurrency,
        orderNotes: formData.remarks || "",
        paymentMethod: formData.paymentMethod,
      };

      console.log(
        "Creating order with payment method:",
        formData.paymentMethod,
      );

      const orderResponse = await createOrder(orderData as any).unwrap();
      localStorage.setItem("order_id", orderResponse?.data?.orderId);
      localStorage.setItem("payment_amount", total.toFixed(2));

      if (formData.paymentMethod === "WALLET") {
        console.log("Order created with wallet payment:", orderResponse);
        setPaymentSuccess(true);
        setLoading(false);
        isProcessingRef.current = false;

        setTimeout(() => {
          navigate("/checkout/success", {
            state: {
              orderData: {
                orderNumber: orderResponse.data?.orderNumber,
                orderId: orderResponse.data?.orderId,
                status: "Confirmed",
                paymentMethod: "Wallet",
                total: total,
                currency: targetCurrency,
                shipping: selectedShipping.name,
              },
            },
          });
        }, 2000);
        return;
      }

      // Gateway payment logic
      const paymentResponse = await fetch(`${url}/api/v1/afspay/initialize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: total.toFixed(2),
          currency: targetCurrency,
          description: `Order payment - ${orderResponse.data?.orderNumber}`,
          operation: "PURCHASE",
        }),
      });

      const paymentData = await paymentResponse.json();

      if (paymentData.success) {
        const { sessionId, successIndicator, orderId } = paymentData.data;

        sessionRef.current = {
          sessionId,
          successIndicator,
          orderId,
          amount: total,
          currency: targetCurrency,
        };

        setTimeout(() => {
          if (containerRef.current && window.Checkout) {
            containerRef.current.innerHTML = "";
            window.Checkout.configure({ session: { id: sessionId } });
            window.Checkout.showEmbeddedPage("#checkout-container");
            setLoading(false);
            isProcessingRef.current = false;
          }
        }, 100);
      } else {
        setError(paymentData.message || "Failed to initialize payment");
        setLoading(false);
        isProcessingRef.current = false;
        setOrderPlaced(false);
      }
    } catch (err: any) {
      console.error("Order creation error:", err);
      setError(err.data?.message || err.message || "Failed to create order");
      setLoading(false);
      isProcessingRef.current = false;
      setOrderPlaced(false);
    }
  };

  const updateOrderAfterPayment = async (
    orderNumber: string,
    resultIndicator: string,
  ) => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;
    setLoading(true);

    try {
      const session = sessionRef.current;

      const callbackData = {
        resultIndicator,
        successIndicator: session?.successIndicator || "",
        sessionId: session?.sessionId || "",
        orderId: orderNumber,
      };

      const result = await handlePaymentCallback(callbackData).unwrap();

      if (result.success) {
        setPaymentSuccess(true);
        setError("");
        setLoading(false);

        setTimeout(() => {
          navigate("/checkout/success", {
            state: { orderData: result.data },
          });
        }, 2000);
      } else {
        throw new Error("Failed to update payment status");
      }
    } catch (error: any) {
      setError(error.message || "Failed to update payment status");
      setLoading(false);
      isProcessingRef.current = false;
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-50 via-white to-purple-50 py-8 px-4 ">
      <div className="max-w-7xl mx-auto mt-20">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-[#153A62] bg-clip-text mb-2">
            Complete Your Order
          </h1>
          <p className="text-gray-600">
            Live shipping rates from Aramex • All prices in {targetCurrency}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Address Options Toggle */}
            {savedAddresses.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h2 className="text-lg font-bold text-gray-900 mb-4">
                  Shipping Address
                </h2>
                <div className="flex gap-4">
                  <label
                    className="flex items-center gap-3 cursor-pointer p-4 border-2 rounded-xl transition-all"
                    style={{
                      borderColor: useExistingAddress ? "#153A62" : "#e5e7eb",
                      backgroundColor: useExistingAddress
                        ? "#f0f4f8"
                        : "#ffffff",
                    }}
                  >
                    <input
                      type="radio"
                      checked={useExistingAddress}
                      onChange={() => {
                        setUseExistingAddress(true);
                        setShippingFormVisible(false);
                      }}
                      className="w-5 h-5 accent-[#153A62]"
                    />
                    <span className="font-semibold text-gray-900">
                      Use Existing Address
                    </span>
                  </label>
                  <label
                    className="flex items-center gap-3 cursor-pointer p-4 border-2 rounded-xl transition-all"
                    style={{
                      borderColor: !useExistingAddress ? "#153A62" : "#e5e7eb",
                      backgroundColor: !useExistingAddress
                        ? "#f0f4f8"
                        : "#ffffff",
                    }}
                  >
                    <input
                      type="radio"
                      checked={!useExistingAddress}
                      onChange={() => {
                        setUseExistingAddress(false);
                        setShippingFormVisible(true);
                      }}
                      className="w-5 h-5 accent-[#153A62]"
                    />
                    <span className="font-semibold text-gray-900">
                      Enter New Address
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Show Shipping Form or Display Existing Address */}
            {useExistingAddress && !shippingFormVisible ? (
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <MapPin className="w-6 h-6 text-[#153A62]" />
                    Shipping Address
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setUseExistingAddress(false);
                      setShippingFormVisible(true);
                    }}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium cursor-pointer"
                  >
                    Change Address
                  </button>
                </div>

                <div className="space-y-3 bg-green-50 p-4 rounded-lg border border-green-200">
                  <p className="text-sm">
                    <strong>Name:</strong> {formData.fullName}
                  </p>
                  <p className="text-sm">
                    <strong>Email:</strong> {formData.email}
                  </p>
                  <p className="text-sm">
                    <strong>Phone:</strong> {formData.countryCode}{" "}
                    {formData.phone}
                  </p>
                  <p className="text-sm">
                    <strong>Address:</strong> {formData.address}
                  </p>
                  <p className="text-sm">
                    <strong>City:</strong> {formData.city}, {formData.state}
                  </p>
                  <p className="text-sm">
                    <strong>Country:</strong> {formData.country} (
                    {formData.zipCode})
                  </p>
                </div>
              </div>
            ) : (
              shippingFormVisible && (
                <ShippingInformationForm
                  formData={formData}
                  formErrors={formErrors}
                  onInputChange={handleInputChange}
                  savedAddresses={savedAddresses}
                  useSavedAddress={useSavedAddress}
                  onUseSavedAddress={(address: any) => {
                    setFormData((prev) => ({
                      ...prev,
                      fullName: address.fullName,
                      email: address.email,
                      countryCode: address.countryCode,
                      phone: address.phone,
                      country: address.country,
                      address: address.address,
                      city: address.city,
                      state: address.state,
                      zipCode: address.zipCode,
                    }));
                    setUseSavedAddress(true);
                    setUseExistingAddress(true);
                    setShippingFormVisible(false);
                  }}
                />
              )
            )}

            <ShippingMethodSelector
              shippingRates={shippingRates}
              selectedShipping={selectedShipping}
              loadingRates={loadingRates}
              ratesError={ratesErrorMessage}
              formErrors={formErrors}
              onSelectShipping={setSelectedShipping}
              onRefreshRates={calculateShippingRates}
            />

            <PaymentMethodSelector
              paymentMethod={formData.paymentMethod}
              walletBalance={convertCurrency(
                walletData?.data?.balance || 0,
                "BHD",
                targetCurrency,
              )}
              walletCurrency={targetCurrency}
              isLoadingWallet={isLoadingWallet}
              hasSufficientBalance={hasSufficientBalance}
              onPaymentMethodChange={handlePaymentMethodChange}
            />
          </div>

          <div className="lg:col-span-1">
            {/* Show Payment Form when order is placed with GATEWAY, otherwise show Order Summary */}
            {orderPlaced &&
            formData.paymentMethod === "GATEWAY" &&
            !paymentSuccess ? (
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 sticky top-20 relative overflow-hidden">
                {/* Full-box Skeleton Overlay */}
                {loading && (
                  <div className="absolute inset-0 bg-white z-20 p-6 animate-fadeIn">
                    <PaymentSkeleton />
                  </div>
                )}

                {/* Normal UI (Title, Amount, Container) - Hidden while loading to avoid overlap */}
                <div className={loading ? "opacity-0 invisible h-0" : "opacity-100 visible h-auto"}>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <CreditCard className="w-6 h-6 text-indigo-600" />
                    Secure Payment
                  </h2>
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg flex justify-between">
                    <span className="text-sm text-gray-600">Amount to Pay:</span>
                    <span className="text-lg font-bold text-gray-900">
                      {targetCurrency} {total.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Mastercard Gateway Container */}
                <div className="relative border-2 border-gray-200 rounded-lg overflow-hidden bg-white">
                  <div
                    ref={containerRef}
                    id="checkout-container"
                    className={`min-h-[500px] max-h-[1000px]! sm:max-h-[1200px]! md:max-h-[1400px]! lg:max-h-[1600px]! xl:max-h-[2000px]! p-4 bg-white transition-opacity duration-300 ${loading ? 'opacity-0 invisible' : 'opacity-100 visible'}`}
                  ></div>
                </div>
                <div className="mt-6 pt-6 border-t">
                  <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4" />
                      <span>256-bit SSL</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>PCI Compliant</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <OrderSummary
                cartItems={cartItems.map((item) => ({
                  ...item,
                  totalPrice: convertCurrency(
                    item.totalPrice || 0,
                    baseCurrency,
                    targetCurrency,
                  ),
                  currency: targetCurrency,
                }))}
                subtotal={subtotal}
                shippingFee={shippingFee}
                tax={tax}
                total={total}
                currency={targetCurrency}
                selectedShipping={selectedShipping}
                error={error}
                loading={loading}
                scriptLoaded={scriptLoaded}
                isCreatingOrder={isCreatingOrder}
                isProcessing={isProcessingRef.current}
                userProfileData={userProfileData}
                hasSufficientBalance={hasSufficientBalance}
                paymentMethod={formData.paymentMethod}
                onPlaceOrder={handlePlaceOrder}
              />
            )}
          </div>
        </div>
      </div>

      {/* Payment Success Notification */}
      {paymentSuccess && (
        <div className="fixed inset-0 bg-opacity-50 backdrop-blur-lg flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full">
            <div className="p-6">
              <div className="flex items-center justify-center mb-6">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <div className="text-center mb-4">
                <p className="text-lg font-semibold text-green-900">
                  Payment Successful!
                </p>
                <p className="text-sm text-green-700 mt-1">
                  Redirecting to confirmation...
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompleteCheckout;
