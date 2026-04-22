/* eslint-disable @typescript-eslint/no-unused-vars */
import BulkUploadSummary from "./BulkUploadSummary";
import { useAppSelector } from "@/hooks/useRedux";
import { useMemo } from "react";


const ConfirmUpload = () => {
  const products = useAppSelector((state) => state.product.bulkProduct)

  // ✅ Remove validation-only fields and ensure clean data
  const newProducts = useMemo(() => {
    return products
      .filter(p => p.status === "valid") // Only include valid products
      .map(({status, issues, ...rest}) => {
        // Ensure all required fields are present
        return {
          ...rest,
          // Make sure dates are properly formatted
          specialPriceStartingDate: rest.specialPriceStartingDate || undefined,
          specialPriceEndingDate: rest.specialPriceEndingDate || undefined,
        };
      });
  }, [products]);

  return (
    <div className="space-y-10">
      {newProducts.length === 0 ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <p className="text-yellow-800">
            No valid products to upload. Please fix the errors in the validation step.
          </p>
        </div>
      ) : (
        <BulkUploadSummary data={newProducts}/>
      )}
    </div>
  );
};

export default ConfirmUpload;