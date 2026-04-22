import { useGetAllProductsAdminQuery, useDeleteProductByIdMutation } from "@/Redux/Features/products/products.api";
import { useState, useMemo } from "react";
import { Trash2, Search, X } from "lucide-react";
import { Product as ProductType } from "@/types/Product";
import toast from "react-hot-toast";
import { getUserCountry } from '@/utils/currencyHelper';
import { COUNTRY_CURRENCY_MAP } from '@/utils/countryCurrencyMap';

const ProductList: React.FC = () => {
  const { data, isLoading } = useGetAllProductsAdminQuery(null);
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductByIdMutation();

  // State management
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; product: ProductType | null }>({
    open: false,
    product: null,
  });

  const itemsPerPage = 5;
  let products: ProductType[] = [];

  if (data) {
    products = data?.data;
  }

  // Get user's currency
  const userCountry = getUserCountry();
  const currency = COUNTRY_CURRENCY_MAP[userCountry] || 'BHD';

  // Filter products based on search
  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products;

    return products.filter((product: ProductType) =>
      product.productName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.productSKU?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  // Calculate pagination
  const totalItems = filteredProducts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);



  const openDeleteModal = (product: ProductType) => {
    setDeleteModal({ open: true, product });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ open: false, product: null });
  };

  const handleDelete = async () => {
    if (!deleteModal.product?._id) return;

    try {
      await deleteProduct(deleteModal.product._id).unwrap();
      toast.success(`"${deleteModal.product.productName}" deleted successfully`);
      closeDeleteModal();
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete product");
      console.error("Delete error:", error);
    }
  };

  // Pagination handlers
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <div className="p-4 sm:p-8 min-h-screen bg-gray-50">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-gray-800">Products</h1>
        <p className="text-gray-600 mt-1">Manage your product inventory</p>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6 border border-gray-200">
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Search size={20} />
          </div>
          <input
            type="text"
            placeholder="Search by product name or SKU..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition outline-none"
          />
        </div>
      </div>

      {/* Table View */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {["Product", "Price", "Seller", "Stock", "Actions"].map(
                  (header) => (
                    <th
                      key={header}
                      className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider"
                    >
                      {header}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                      <p className="text-gray-500">Loading products...</p>
                    </div>
                  </td>
                </tr>
              ) : currentProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-4xl">📦</span>
                      <p className="text-gray-500 font-medium">No products found</p>
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery("")}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          Clear search
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                currentProducts.map((product: ProductType) => {
                  const {
                    _id,
                    productName,
                    productSKU,
                    pricePerUnit,
                    specialPrice,
                    seller,
                    stock,
                    mainImageUrl,
                  } = product;

                  const displayPrice = specialPrice || pricePerUnit;
                  const stockPercent = Math.min(stock, 100);

                  return (
                    <tr
                      key={_id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {mainImageUrl ? (
                            <img
                              src={mainImageUrl}
                              alt={productName}
                              className="w-12 h-12 object-cover rounded-lg mr-3 border border-gray-200"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-gray-100 rounded-lg mr-3 flex items-center justify-center">
                              <span className="text-2xl">📦</span>
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-gray-900">
                              {productName}
                            </p>
                            <p className="text-xs text-gray-500">
                              SKU: {productSKU}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-gray-900 font-semibold">
                            {currency} {displayPrice?.toFixed(2)}
                          </p>
                          {specialPrice && (
                            <p className="text-xs text-gray-500 line-through">
                              {currency} {pricePerUnit?.toFixed(2)}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-700 font-medium">
                          {seller?.name || "Unknown"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <span
                            className={`text-sm font-semibold min-w-8 ${stock === 0 ? "text-red-600" : "text-gray-900"
                              }`}
                          >
                            {stock}
                          </span>
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-full rounded-full transition-all ${stock === 0 ? "bg-red-500" : stock < 20 ? "bg-yellow-500" : "bg-green-500"
                                }`}
                              style={{ width: `${stockPercent}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => openDeleteModal(product)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                            title="Delete product"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-6 flex-wrap gap-4">
          <p className="text-sm text-gray-600">
            Showing {totalItems === 0 ? 0 : startIndex + 1} to{" "}
            {Math.min(endIndex, totalItems)} of {totalItems} products
          </p>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-2 border border-gray-300 cursor-pointer rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              Previous
            </button>

            {getPageNumbers().map((page, index) =>
              page === "..." ? (
                <span key={`ellipsis-${index}`} className="px-2 text-gray-400">
                  ...
                </span>
              ) : (
                <button
                  key={page}
                  onClick={() => handlePageChange(page as number)}
                  className={`px-4 py-2 rounded-lg font-medium cursor-pointer transition-colors ${currentPage === page
                      ? "bg-blue-600 text-white shadow-sm"
                      : "border border-gray-300 text-gray-600 hover:bg-gray-50"
                    }`}
                >
                  {page}
                </button>
              )
            )}

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-2 border border-gray-300 cursor-pointer rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.open && (
        <div className="fixed inset-0 backdrop-blur-lg bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={closeDeleteModal}
              className="absolute cursor-pointer top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
              disabled={isDeleting}
            >
              <X size={20} />
            </button>

            <div className="mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="text-red-600" size={24} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 text-center mb-2">
                Delete Product
              </h2>
              <p className="text-gray-600 text-center text-sm">
                Are you sure you want to delete this product? This action cannot be undone.
              </p>
            </div>

            {deleteModal.product && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex items-center">
                  {deleteModal.product.mainImageUrl ? (
                    <img
                      src={deleteModal.product.mainImageUrl}
                      alt={deleteModal.product.productName}
                      className="w-16 h-16 object-cover rounded-lg mr-3 border border-gray-200"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-200 rounded-lg mr-3 flex items-center justify-center">
                      <span className="text-3xl">📦</span>
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {deleteModal.product.productName}
                    </p>
                    <p className="text-sm text-gray-500">
                      SKU: {deleteModal.product.productSKU}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Price: ${(deleteModal.product.specialPrice || deleteModal.product.pricePerUnit)?.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={closeDeleteModal}
                disabled={isDeleting}
                className="flex-1 cursor-pointer px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Deleting...
                  </>
                ) : (
                  "Delete Product"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Product: React.FC = () => {
  return (
    <div className="font-sans antialiased">
      <ProductList />
    </div>
  );
};

export default Product;