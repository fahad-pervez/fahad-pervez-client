import { MediaData } from "@/types/SellerDashboardTypes/MediaUpload";
import { ProductFormValues } from "./ProductForm";

export const buildFormData = (
  data: Partial<ProductFormValues>,
  media: MediaData | null | undefined,
  categoryId: string,
  isEdit: boolean = false
): FormData => {
  const formData = new FormData();

  // For new products, validate required fields
  if (!isEdit) {
    const requiredFields = [
      'productName', 'productSKU', 'productDescription', 
      'stock', 'weight'
    ];
    
    for (const field of requiredFields) {
      if (!data[field as keyof ProductFormValues]) {
        throw new Error(`${field} is required`);
      }
    }
    
    if (!categoryId) throw new Error("productCategory is required");
    
    if (!data.countryPricing || data.countryPricing.length === 0) {
      throw new Error("At least one country with pricing is required");
    }
  }

  // Basic fields
  if (data.productName) formData.append("productName", data.productName);
  if (categoryId) formData.append("productCategory", categoryId);
  if (data.productSKU) formData.append("productSKU", data.productSKU);
  if (data.productDescription) formData.append("productDescription", data.productDescription);
  
  if (data.stock !== undefined) formData.append("stock", String(data.stock));
  if (data.weight !== undefined) formData.append("weight", String(data.weight));

  // Optional fields
  if (data.companyName) formData.append("companyName", data.companyName);
  if (data.gender) formData.append("gender", data.gender);
  if (data.availableSize) formData.append("availableSize", data.availableSize);

  // Country Pricing - send as JSON string
  if (data.countryPricing && data.countryPricing.length > 0) {
    formData.append("countryPricing", JSON.stringify(data.countryPricing));
    const countries = data.countryPricing.map(cp => cp.country);
    formData.append("availableCountries", JSON.stringify(countries));
  }

  // Special pricing dates
  if (data.specialPriceStartingDate)
    formData.append("specialPriceStartingDate", data.specialPriceStartingDate);
  if (data.specialPriceEndingDate)
    formData.append("specialPriceEndingDate", data.specialPriceEndingDate);

  // Dimensions
  if (data.length !== undefined) formData.append("length", String(data.length));
  if (data.width !== undefined) formData.append("width", String(data.width));
  if (data.height !== undefined) formData.append("height", String(data.height));

  // Media files
  if (media?.images?.mainImage) formData.append("mainImage", media.images.mainImage);
  if (media?.images?.sideImage) formData.append("sideImage", media.images.sideImage);
  if (media?.images?.sideImage2) formData.append("sideImage2", media.images.sideImage2);
  if (media?.images?.lastImage) formData.append("lastImage", media.images.lastImage);
  if (media?.video) formData.append("video", media.video);

  return formData;
};