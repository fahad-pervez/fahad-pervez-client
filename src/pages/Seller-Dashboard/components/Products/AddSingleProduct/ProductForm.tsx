import CommonForm from "@/common/CommonForm";
import { z } from "zod";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useGetAllCategoriesQuery } from "@/Redux/Features/categories/categories.api";
import { CountryPrice, Product } from "@/types/Product";
import { CommonFormRef } from "@/types/CommonForm";
import { Spinner } from "@/components/ui/spinner";
import CountryPricing from "@/components/CountryPricing";

// Updated schema with country pricing OPTIONAL
const productSchema = z.object({
  productName: z.string().min(1, "Product name is required"),
  productCategory: z.string().min(1, "Product category is required"),
  productSKU: z.string().min(1, "Product SKU is required"),
  companyName: z.string().optional(),
  gender: z.string().optional(),
  availableSize: z.string().optional(),
  productDescription: z.string().min(1, "Product description is required"),
  stock: z.number().min(0, "Stock must be 0 or greater").or(z.string().transform(Number)),
  weight: z.number().min(0, "Weight is required").or(z.string().transform(Number)),
  // MAKE THIS OPTIONAL since it's handled separately
  countryPricing: z.array(z.object({
    country: z.string(),
    currency: z.string(),
    pricePerUnit: z.number(),
    specialPrice: z.number().optional(),
  })).optional(), // <-- Changed from .min(1, ...) to .optional()
  specialPriceStartingDate: z.string().optional(),
  specialPriceEndingDate: z.string().optional(),
  length: z.number().optional().or(z.string().transform(Number)),
  width: z.number().optional().or(z.string().transform(Number)),
  height: z.number().optional().or(z.string().transform(Number)),
});

export type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
  onSubmit: (data: ProductFormValues) => void;
  defaultValue?: Product;
  isEditMode?: boolean;
}

export interface ProductFormRef {
  submit: () => Promise<void>;
}

const ProductForm = forwardRef<ProductFormRef, ProductFormProps>(
  ({ onSubmit, defaultValue, isEditMode }, ref) => {
    const { data: categories, isLoading: categoriesLoading } = useGetAllCategoriesQuery({});
    const formRef = useRef<CommonFormRef>(null);
    const [isReady, setIsReady] = useState(false);
    const [countryPricing, setCountryPricing] = useState<CountryPrice[]>(
      defaultValue?.countryPricing || []
    );
    const [specialPriceDates, setSpecialPriceDates] = useState({
      start: defaultValue?.specialPriceStartingDate
        ? new Date(defaultValue.specialPriceStartingDate).toISOString().split('T')[0]
        : "",
      end: defaultValue?.specialPriceEndingDate
        ? new Date(defaultValue.specialPriceEndingDate).toISOString().split('T')[0]
        : "",
    });

    useImperativeHandle(ref, () => ({
      submit: async () => {
        console.log("ProductForm submit called");
        console.log("Country pricing:", countryPricing);

        // Validate country pricing
        if (countryPricing.length === 0) {
          throw new Error("Please add at least one country with pricing");
        }

        // Validate all prices are set
        const invalidPricing = countryPricing.find(cp => !cp.pricePerUnit || cp.pricePerUnit <= 0);
        if (invalidPricing) {
          throw new Error(`Please set a valid price for ${invalidPricing.country}`);
        }

        console.log("Calling formRef.current.submit()");

        if (!formRef.current) {
          throw new Error("Form reference is not available");
        }

        await formRef.current.submit();
      },
    }));

    useEffect(() => {
      if (!categoriesLoading && categories) {
        setIsReady(true);
      }
    }, [categoriesLoading, categories]);

    if (isEditMode && (!isReady || !defaultValue)) {
      return <div><Spinner /></div>;
    }

    if (!isEditMode && categoriesLoading) {
      return <div><Spinner /></div>;
    }

    const getCategoryNameFromId = (categoryId: string) => {
      const category = categories?.data?.find((item: { _id: string }) => item._id === categoryId);
      return category?.categoryName;
    };

    const handleFormSubmit = (data: any) => {
      // Validate country pricing here as well (backup validation)
      if (countryPricing.length === 0) {
        throw new Error("Please add at least one country with pricing");
      }

      const invalidPricing = countryPricing.find(cp => !cp.pricePerUnit || cp.pricePerUnit <= 0);
      if (invalidPricing) {
        throw new Error(`Please set a valid price for ${invalidPricing.country}`);
      }

      // Add country pricing to form data
      const formData = {
        ...data,
        countryPricing,
        specialPriceStartingDate: specialPriceDates.start || undefined,
        specialPriceEndingDate: specialPriceDates.end || undefined,
        availableCountries: countryPricing.map(cp => cp.country),
      };
      onSubmit(formData);
    };

    const fields = [
      {
        name: "productName",
        label: "Product Name*",
        type: "text",
        placeholder: "Your product name",
        defaultValue: defaultValue?.productName,
      },
      {
        name: "productCategory",
        label: "Product Category*",
        type: "select",
        placeholder: "Select a category",
        options: categories?.data?.map((category: { categoryName: string }) => category?.categoryName),
        defaultValue: defaultValue?.productCategory
          ? getCategoryNameFromId(defaultValue.productCategory)
          : "",
      },
      {
        name: "productSKU",
        label: "SKU*",
        type: "text",
        placeholder: "Enter SKU no",
        defaultValue: defaultValue?.productSKU,
      },
      {
        name: "companyName",
        label: "Brand/Company Name",
        type: "text",
        placeholder: "Brand name",
        defaultValue: defaultValue?.companyName,
      },
      {
        name: "gender",
        label: "Gender",
        type: "select",
        placeholder: "Select gender",
        options: ["Male", "Female", "Unisex"],
        defaultValue: defaultValue?.gender,
      },
      {
        name: "availableSize",
        label: "Size (If available)",
        type: "text",
        placeholder: "Size",
        defaultValue: defaultValue?.availableSize,
      },
      {
        name: "productDescription",
        label: "Product Description*",
        type: "textarea",
        placeholder: "About product",
        defaultValue: defaultValue?.productDescription,
      },
      {
        name: "stock",
        label: "Total Product Quantity*",
        type: "number",
        placeholder: "00",
        defaultValue: defaultValue?.stock,
      },
      {
        name: "weight",
        label: "Weight* (in KG)",
        type: "number",
        placeholder: "00",
        defaultValue: defaultValue?.weight,
      },
    ];

    return (
      <div className="bg-white shadow rounded-lg p-6 space-y-6">
        <h3 className="border-b-2 border-b-border border-gray-300 pb-2">Product Information</h3>

        <CommonForm
          ref={formRef}
          fields={fields}
          schema={productSchema}
          onSubmit={handleFormSubmit}
        />

        {/* Special Price Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-300">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Special Price From
            </label>
            <input
              type="date"
              value={specialPriceDates.start}
              onChange={(e) => setSpecialPriceDates(prev => ({ ...prev, start: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Special Price To
            </label>
            <input
              type="date"
              value={specialPriceDates.end}
              onChange={(e) => setSpecialPriceDates(prev => ({ ...prev, end: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Country Pricing Component */}
        <div className="pt-4 border-t border-gray-300">
          <CountryPricing
            value={countryPricing}
            onChange={setCountryPricing}
            specialPriceStartDate={specialPriceDates.start}
            specialPriceEndDate={specialPriceDates.end}
          />
        </div>
      </div>
    );
  }
);

export default ProductForm;