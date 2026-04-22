/* eslint-disable @typescript-eslint/no-explicit-any */
import PrimaryButton from "@/common/PrimaryButton";
import { useAddBulkProductMutation } from "@/Redux/Features/products/products.api";
import { Product } from "@/types/Product";
import { CheckCircle } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function BulkUploadSummary({ data }: { data: Product[] }) {
  const navigate = useNavigate();
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [addBulkProduct] = useAddBulkProductMutation();

  const handleBulkSubmit = async () => {
    try {
      if (!isConfirmed) {
        setError("Please confirm before submitting");
        return;
      }

      const res = await addBulkProduct(data).unwrap();
      if (res.success) {
        toast.success("Products added successfully");
        navigate("/seller-dashboard/products");
      }
    } catch (error: { data?: { message?: string } } | any) {
      toast.error(error.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="space-y-6">

      {/* Confirmation Overview Card */}
      <div className="bg-primary-green/10 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-primary-green rounded-full flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-light-background" />
          </div>
          <h3 className="p1 font-medium">Upload Summary</h3>
        </div>

        <p className="p2 text-base text-light-gray">
          You are about to upload <strong>{data.length}</strong> products to your store.
          Please review your data before confirming. Once submitted, the products will
          be added to your inventory.
        </p>
      </div>

      {/* Confirmation Section */}
      <div className="bg-light-background rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

          <div className="grid items-start">
            <label className="flex items-start gap-3 cursor-pointer flex-1">
              <input
                type="checkbox"
                checked={isConfirmed}
                onChange={(e) => {
                  setIsConfirmed(e.target.checked);
                  setError("");
                }}
                className="mt-0.5 w-4 h-4 rounded border-border text-primary-blue focus:ring-primary-blue"
              />
              <span className="p2">
                I confirm that all product information is accurate and complies with
                the platform's listing policies.
              </span>
            </label>

            {error && <span className="text-red-500 mt-1">{error}</span>}
          </div>

          <div className="flex items-center gap-3">
            <PrimaryButton
              type="Outline"
              title="Cancel Upload"
              className="border-border text-light-gray"
              onClick={() => navigate(-1)}
            />

            <PrimaryButton
              type="Primary"
              title="Confirm Upload"
              className="px-5"
              onClick={handleBulkSubmit}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
