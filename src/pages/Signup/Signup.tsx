// Signup.tsx - Complete Implementation with Origin Address
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import BasicInfo from '@/components/AllRegister/BasicInfo/BasicInfo';
import BusinessInfo from '@/components/AllRegister/BusinessInfo/BusinessInfo';
import OriginAddress from '@/components/AllRegister/OriginAddress';
import LikeToSell from '@/components/AllRegister/LikeToSell/LikeToSell';
import ShippingInfo from '@/components/AllRegister/ShippingInfo/ShippingInfo';
import PaymentInfo from '@/components/AllRegister/PaymentInfo/PaymentInfo';
import ContractInfo from '@/components/AllRegister/ContractInfo/ContractInfo';
import Review from '@/components/AllRegister/Review/Review';
import { useRegisterVendorMutation } from '@/Redux/Features/user/user.api';
import Swal from 'sweetalert2';

export interface VendorFormData {
  // Basic Info
  name: string;
  email: string;
  phone: string;
  password: string;

  // Business Info
  businessName: string;
  businessCRNumber: string;
  businessType: string;
  businessDescription: string;
  country: string;
  CRDocuments: File | null;

  // Origin Address
  originAddress: {
    Line1: string;
    Line2?: string;
    Line3?: string;
    City: string;
    PostCode: string;
    CountryCode: string;
  };

  // Product Info
  productCategory: string[];

  // Shipping Info
  shippingLocation: string[];
  storeDescription: string;

  // Payment Info
  paymentMethod: "Bank Account";
  bankAccountHolderName: string;
  bankAccountNumber: string;
  bankRoughingNumber: string;
  taxId: string;
  isPrivacyPolicyAccepted: boolean;

  // Contract Info
  vendorSignature: File | null;
  vendorContract: File | null;
  isSellerPolicyAccepted: boolean;
}

const Signup: React.FC = () => {
  const navigate = useNavigate();
  const [registerVendor, { isLoading }] = useRegisterVendorMutation();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<VendorFormData>({
    name: '',
    email: '',
    phone: '',
    password: '',
    businessName: '',
    businessCRNumber: '',
    businessType: '',
    businessDescription: '',
    country: 'BH',
    CRDocuments: null,
    originAddress: {
      Line1: '',
      Line2: '',
      Line3: '',
      City: '',
      PostCode: '',
      CountryCode: 'BH'
    },
    productCategory: [],
    shippingLocation: [],
    storeDescription: '',
    paymentMethod: 'Bank Account',
    bankAccountHolderName: '',
    bankAccountNumber: '',
    bankRoughingNumber: '',
    taxId: '',
    isPrivacyPolicyAccepted: false,
    vendorSignature: null,
    vendorContract: null,
    isSellerPolicyAccepted: false,
  });

  const handleSubmit = async () => {
    try {
      // Validate all required files are present
      if (!formData.CRDocuments) {
        toast.error('CR Documents are required');
        return;
      }
      if (!formData.vendorSignature) {
        toast.error('Vendor signature is required');
        return;
      }
      if (!formData.vendorContract) {
        toast.error('Vendor contract is required');
        return;
      }

      // Validate origin address
      if (!formData.originAddress.Line1 || !formData.originAddress.City ||
        !formData.originAddress.PostCode || !formData.originAddress.CountryCode) {
        toast.error('Origin address is incomplete');
        return;
      }

      // Create FormData for multipart/form-data
      const formDataToSend = new FormData();

      // Basic Info
      formDataToSend.append('name', formData.name);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('password', formData.password);

      // Business Info
      formDataToSend.append('businessName', formData.businessName);
      formDataToSend.append('businessCRNumber', formData.businessCRNumber);
      formDataToSend.append('businessType', formData.businessType);
      formDataToSend.append('businessDescription', formData.businessDescription);
      formDataToSend.append('country', formData.country);

      // Upload CR Documents (File)
      if (formData.CRDocuments) {
        formDataToSend.append('CRDocuments', formData.CRDocuments);
      }

      // Origin Address - Send as JSON string
      formDataToSend.append('originAddress', JSON.stringify(formData.originAddress));

      // Product Category (array) - Backend expects productCategory[]
      // Only send valid ObjectIds (filter out any string values like 'consumables')
      const validCategories = formData.productCategory.filter((category) => {
        // Check if it's a valid ObjectId (24 character hex string)
        return /^[0-9a-fA-F]{24}$/.test(category);
      });

      validCategories.forEach((category) => {
        formDataToSend.append('productCategory[]', category);
      });

      // Shipping Location (array) - Backend expects shippingLocation[]
      formData.shippingLocation.forEach((location) => {
        formDataToSend.append('shippingLocation[]', location);
      });

      formDataToSend.append('storeDescription', formData.storeDescription);

      // Payment Info
      formDataToSend.append('paymentMethod', formData.paymentMethod);

      // Only add bank details if payment method is Bank Account
      if (formData.paymentMethod === 'Bank Account') {
        formDataToSend.append('bankAccountHolderName', formData.bankAccountHolderName);
        formDataToSend.append('bankAccountNumber', formData.bankAccountNumber);
        formDataToSend.append('bankRoughingNumber', formData.bankRoughingNumber);
      }

      if (formData.taxId) {
        formDataToSend.append('taxId', formData.taxId);
      }

      formDataToSend.append('isPrivacyPolicyAccepted', formData.isPrivacyPolicyAccepted.toString());

      // Contract Documents (Files)
      if (formData.vendorSignature) {
        formDataToSend.append('vendorSignature', formData.vendorSignature);
      }

      if (formData.vendorContract) {
        formDataToSend.append('vendorContract', formData.vendorContract);
      }

      formDataToSend.append('isSellerPolicyAccepted', formData.isSellerPolicyAccepted.toString());

      // Log FormData for debugging
      console.log('Submitting vendor registration...');
      for (let pair of formDataToSend.entries()) {
        console.log(pair[0], pair[1]);
      }

      // Submit the form
      const response = await registerVendor(formDataToSend).unwrap();
      Swal.fire({
        title: response.message,
        icon: "success",
        draggable: true
      });

      // Redirect to login or pending approval page
      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (error: any) {
      console.error('Registration error:', error);
      const errorMessage = error?.data?.message || error?.message || 'Registration failed. Please try again.';
      toast.error(errorMessage);
    }
  };

  const handleNext = (data: Partial<VendorFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
    setCurrentStep((prev) => prev + 1);
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => prev - 1);
  };

  return (
    <div>
      {currentStep === 1 && (
        <BasicInfo
          onNext={handleNext}
          initialData={{
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
          }}
        />
      )}

      {currentStep === 2 && (
        <BusinessInfo
          onPrevious={handlePrevious}
          onNext={handleNext}
          initialData={{
            businessName: formData.businessName,
            businessCRNumber: formData.businessCRNumber,
            businessType: formData.businessType,
            businessDescription: formData.businessDescription,
            country: formData.country,
            CRDocuments: formData.CRDocuments,
          }}
        />
      )}

      {currentStep === 3 && (
        <OriginAddress
          onPrevious={handlePrevious}
          onNext={handleNext}
          initialData={{
            originAddress: formData.originAddress
          }}
        />
      )}

      {currentStep === 4 && (
        <LikeToSell
          onPrevious={handlePrevious}
          onNext={() => setCurrentStep((prev) => prev + 1)}
          initialData={{
            productCategory: formData.productCategory,
          }}
        />
      )}

      {currentStep === 5 && (
        <ShippingInfo
          onPrevious={handlePrevious}
          onNext={handleNext}
          initialData={{
            productCategory: formData.productCategory,
            shippingLocation: formData.shippingLocation,
            storeDescription: formData.storeDescription,
          }}
        />
      )}

      {currentStep === 6 && (
        <PaymentInfo
          onPrevious={handlePrevious}
          onNext={handleNext}
          initialData={{
            paymentMethod: formData.paymentMethod,
            bankAccountHolderName: formData.bankAccountHolderName,
            bankAccountNumber: formData.bankAccountNumber,
            bankRoughingNumber: formData.bankRoughingNumber,
            taxId: formData.taxId,
            isPrivacyPolicyAccepted: formData.isPrivacyPolicyAccepted,
          }}
        />
      )}

      {currentStep === 7 && (
        <ContractInfo
          vendorData={{
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            businessName: formData.businessName,
            businessCRNumber: formData.businessCRNumber,
            businessType: formData.businessType,
            businessDescription: formData.businessDescription,
            country: formData.country,
          }}
          onPrevious={handlePrevious}
          onNext={handleNext}
          initialData={{
            vendorSignature: formData.vendorSignature,
            vendorContract: formData.vendorContract,
            isSellerPolicyAccepted: formData.isSellerPolicyAccepted,
          }}
        />
      )}

      {currentStep === 8 && (
        <Review
          formData={formData}
          onPrevious={handlePrevious}
          onSubmit={handleSubmit}
          isLoading={isLoading}
        />
      )}
    </div>
  );
};

export default Signup;