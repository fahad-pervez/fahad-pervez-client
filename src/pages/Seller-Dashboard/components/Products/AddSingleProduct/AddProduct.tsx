import ProductForm, { ProductFormValues, ProductFormRef } from "./ProductForm";
import PrimaryButton from "@/common/PrimaryButton";
import { FaPlus } from "react-icons/fa6";
import { useNavigate } from "react-router-dom"; 
import MediaUpload from "./MediaUpload";
import { useAddProductMutation } from "@/Redux/Features/products/products.api"; 
import { useState, useRef } from "react"; 
import { toast } from "sonner";
import { useGetAllCategoriesQuery } from "@/Redux/Features/categories/categories.api";
import { buildFormData } from "./buildFormData";
import { MediaData } from "@/types/SellerDashboardTypes/MediaUpload";

const AddProductPage = () => {
  const navigate = useNavigate();
  const { data: categories } = useGetAllCategoriesQuery({});
  const [addProduct] = useAddProductMutation();
  const [mediaData, setMediaData] = useState<MediaData | null>(null);
  const productFormRef = useRef<ProductFormRef>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSaveChanges = async () => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      if (!productFormRef.current) {
        toast.error("Form is not ready");
        return;
      }
      
      await productFormRef.current.submit();
    } catch (error: any) {
      console.error("Validation error:", error);
      toast.error(error.message || "Validation failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = async (data: Partial<ProductFormValues>) => {
    console.log("Form submitted with data:", data);
    
    // 1. Ensure main image is uploaded
    if (!mediaData || !mediaData.images.mainImage) {
      toast.error("Please select at least a main image.");
      throw new Error("Main image is required");
    }

    // 2. Validate country pricing
    if (!data.countryPricing || data.countryPricing.length === 0) {
      toast.error("Please add at least one country with pricing.");
      throw new Error("Country pricing is required");
    }

    // 3. Validate all prices are set
    const invalidPricing = data.countryPricing.find(
      cp => !cp.pricePerUnit || cp.pricePerUnit <= 0
    );
    if (invalidPricing) {
      toast.error(`Please set a valid price for ${invalidPricing.country}`);
      throw new Error("Invalid pricing");
    }

    // 4. Handle category lookup
    const categoryNameOrId = data.productCategory;
    if (!categoryNameOrId) {
      toast.error("Please select a product category.");
      throw new Error("Category is required");
    }

    const category = categories?.data?.find(
      (item: { _id: string; categoryName: string }) =>
        item._id === categoryNameOrId || item.categoryName === categoryNameOrId
    );

    if (!category || !category._id) {
      toast.error("Invalid category selected.");
      throw new Error("Invalid category");
    }

    const categoryId = category._id;
    
    const formData = buildFormData(
      data,
      mediaData,
      categoryId,
      false 
    );

    try {
      toast.loading("Adding product...", { id: "productAction" });
      const res = await addProduct(formData).unwrap();
      
      if (res.success) {
        toast.success("Product added successfully!", { id: "productAction" });
        navigate("/seller-dashboard/products");
      } else {
        toast.error(res.message || "Failed to add product.", {
          id: "productAction",
        });
      }
    } catch (error: any) {
      console.error("Failed to add product:", error);
      toast.error(error?.data?.message || "An unexpected error occurred.", { 
        id: "productAction" 
      });
      throw error;
    }
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div></div>
        <PrimaryButton
          type="Primary"
          title="Bulk Upload"
          rightIcon={<FaPlus />}
          className="px-12"
          onClick={() => navigate("/seller-dashboard/products/add-bulk-product")}
        />
      </div>

      <div className="flex gap-10">
        <div className="space-y-10 flex-2">
          <MediaUpload onMediaChange={setMediaData} />

          <ProductForm
            ref={productFormRef}
            onSubmit={handleFormSubmit}
            isEditMode={false}
          />

          <div className="flex gap-6 justify-end">
            <PrimaryButton
              type="Outline"
              title="Cancel"
              onClick={() => navigate("/seller-dashboard/products")}
            />
            <PrimaryButton
              type="Primary"
              title="Create Product"
              onClick={handleSaveChanges}
              disabled={isSubmitting}
              className="w-full sm:w-auto min-w-[120px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddProductPage;