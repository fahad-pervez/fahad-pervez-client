import { useState, useMemo, useCallback, memo } from "react";
import { ChevronLeft, ChevronRight, Eye, Pencil, Trash2 } from "lucide-react";
import { Product as ProductType } from "@/types/Product";
import { useNavigate } from "react-router-dom";
import { useDeleteProductByIdMutation } from "@/Redux/Features/products/products.api";
import { toast } from "sonner";

const calculateRevenue = (product: ProductType) => {
  if (!product.countryPricing || product.countryPricing.length === 0) return 0;
  
  const pricing = product.countryPricing[0];
  const price = pricing.specialPrice || pricing.pricePerUnit || 0;
  return price * product.stock;
};

const getProductPrice = (product: ProductType) => {
  if (!product.countryPricing || product.countryPricing.length === 0) return 0;
  
  const pricing = product.countryPricing[0];
  return pricing.specialPrice || pricing.pricePerUnit || 0;
};

const getProductCurrency = (product: ProductType) => {
  if (!product.countryPricing || product.countryPricing.length === 0) return "BHD";
  
  return product.countryPricing[0].currency || "BHD";
};

const formatCurrency = (amount: number | null | undefined, currency: string) => {
  const value = amount ?? 0;
  return `${currency} ${value.toFixed(2)}`;
};

// --- Delete Confirmation Modal ---
interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  productName: string;
  isDeleting: boolean;
}

const DeleteConfirmationModal = memo(({ isOpen, onClose, onConfirm, productName, isDeleting }: DeleteModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-lg bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
        <div className="flex items-start gap-4">
          <div className="shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
            <Trash2 className="w-6 h-6 text-red-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Product</h3>
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to delete <span className="font-semibold">"{productName}"</span>? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={onClose}
                disabled={isDeleting}
                className="cursor-pointer px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                disabled={isDeleting}
                className="cursor-pointer px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

DeleteConfirmationModal.displayName = 'DeleteConfirmationModal';

// --- Memoized Table Row Component ---
interface ProductTableRowProps {
  product: ProductType;
  onDelete: (product: ProductType) => void;
}

const ProductTableRow = memo(({ product, onDelete }: ProductTableRowProps) => {
  const navigate = useNavigate();

  const handleEdit = () => {
    navigate(`/seller-dashboard/products/add-single-product/${product._id}`);
  };

  const price = getProductPrice(product);
  const currency = getProductCurrency(product);
  const revenue = calculateRevenue(product);

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <img
            src={product.mainImageUrl}
            alt={product.productName}
            className="w-12 h-12 rounded-lg object-cover border border-gray-200"
          />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-900 line-clamp-1">
              {product.productName}
            </span>
            <span className="text-xs text-gray-500">
              SKU: {product.productSKU}
            </span>
          </div>
        </div>
      </td>
      <td className="px-4 py-4">
        <span className="text-sm font-medium text-gray-900">
          {formatCurrency(price, currency)}
        </span>
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900 w-8">
            {product.stock}
          </span>
        </div>
      </td>
      <td className="px-4 py-4">
        <span className="text-sm font-medium text-gray-900">
          {formatCurrency(revenue, currency)}
        </span>
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
          <button 
            className="text-blue-600 cursor-pointer hover:text-blue-700 font-medium text-sm flex items-center gap-1 transition-colors p-1.5 rounded hover:bg-blue-50" 
            onClick={() => navigate(`/product-details/${product._id}`)}
            title="View product"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button 
            className="text-green-600 cursor-pointer hover:text-green-700 font-medium text-sm flex items-center gap-1 transition-colors p-1.5 rounded hover:bg-green-50" 
            onClick={handleEdit}
            title="Edit product"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button 
            className="text-red-600 cursor-pointer hover:text-red-700 font-medium text-sm flex items-center gap-1 transition-colors p-1.5 rounded hover:bg-red-50" 
            onClick={() => onDelete(product)}
            title="Delete product"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
});

ProductTableRow.displayName = 'ProductTableRow';

// --- Main Product Table Component ---

interface ProductTableProps {
  products: ProductType[];
  totalProduct: number;
}

export default function ProductTable({
  products,
  totalProduct,
}: ProductTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    product: ProductType | null;
  }>({
    isOpen: false,
    product: null,
  });

  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductByIdMutation();
  const itemsPerPage = 10;

  const currentProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return products.slice(startIndex, startIndex + itemsPerPage);
  }, [products, currentPage]);

  const totalPages = useMemo(() => Math.ceil(products.length / itemsPerPage), [products.length]);

  const handleDeleteClick = useCallback((product: ProductType) => {
    setDeleteModal({ isOpen: true, product });
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteModal.product?._id) return;

    try {
      await deleteProduct(deleteModal.product._id).unwrap();
      toast.success(`Product "${deleteModal.product.productName}" deleted successfully`);
      setDeleteModal({ isOpen: false, product: null });
    } catch (error) {
      toast.error("Failed to delete product. Please try again.");
      console.error("Delete error:", error);
    }
  }, [deleteModal.product, deleteProduct]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteModal({ isOpen: false, product: null });
  }, []);

  if (totalProduct === 0) {
    return (
      <div className="w-full bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <p className="text-gray-500">No products found</p>
      </div>
    );
  }

  return (
    <>
      <div className="w-full bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Product</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Price</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Stock</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Revenue</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {currentProducts?.map((product: ProductType) => (
                <ProductTableRow
                  key={product._id}
                  product={product}
                  onDelete={handleDeleteClick}
                />
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(currentPage * itemsPerPage, products.length)} of{" "}
            {products.length} products
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1.5 text-sm font-medium rounded border transition-colors ${
                  currentPage === page
                    ? "bg-blue-600 text-white border-blue-600"
                    : "border-gray-300 text-gray-700 hover:bg-gray-100"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        productName={deleteModal.product?.productName || ""}
        isDeleting={isDeleting}
      />
    </>
  );
}