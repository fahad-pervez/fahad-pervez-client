import PrimaryButton from "@/common/PrimaryButton";
import { useAppSelector } from "@/hooks/useRedux";
import { useNavigate } from "react-router-dom";
import BulkProductTable from "./BulkProductTable";


const BulkValidation = () => {
const navigate = useNavigate()
const bulkProduct = useAppSelector((state) => state.product.bulkProduct)

  return (
    <div className="space-y-10">
      <div className="space-y-6">
        <h2 className="font-medium">Fix Products Issue</h2>
        <BulkProductTable products={bulkProduct}/>
        <p className="ml-1 text-yellow-700 bg-yellow-50 px-5 pl-5 max-w-[425px] py-1 rounded-2xl">Fix the product issues or errors after uploading.</p>
      </div>
      <div className="flex items-center justify-end">
      <PrimaryButton type="Primary" title="Review & Confirm Upload" onClick={()=> navigate("/seller-dashboard/products/confirm-upload")}/>
      </div>
    </div>
  );
};

export default BulkValidation;