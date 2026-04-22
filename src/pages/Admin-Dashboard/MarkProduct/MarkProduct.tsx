import React, { useState } from 'react';
import { useGetAllProductsAdminQuery, useMarkProductMutation } from '@/Redux/Features/products/products.api'

const AdminProductMarking = () => {
  const { data: productsData, isLoading, refetch } = useGetAllProductsAdminQuery({});
  const [markProduct] = useMarkProductMutation();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMark, setFilterMark] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingProductId, setLoadingProductId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const itemsPerPage = 15;

  const products = productsData?.data || [];

  const handleMarkToggle = async (productId: string, markType: string, currentValue: boolean, productName: string) => {
    setLoadingProductId(productId);
    try {
      await markProduct({
        id: productId,
        [markType]: !currentValue,
      }).unwrap();
      
      // Show success message
      const markLabel = {
        isSpecial: 'Special',
        isTrending: 'Trending',
        isBestSeller: 'Best Seller',
        isMDItemsLive: 'MD Items Live'
      }[markType];
      
      setSuccessMessage(`${productName} ${!currentValue ? 'marked as' : 'unmarked from'} ${markLabel}!`);
      
      // Refetch data
      await refetch();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error: any) {
      console.error('Failed to update mark:', error);
      setSuccessMessage(`Error: ${error?.data?.message || 'Failed to update mark'}`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } finally {
      setLoadingProductId(null);
    }
  };

  const filteredProducts = products.filter((product: any) => {
    const matchesSearch = product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.productSKU.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterMark === 'all') return matchesSearch;
    if (filterMark === 'special') return matchesSearch && product.isSpecial;
    if (filterMark === 'trending') return matchesSearch && product.isTrending;
    if (filterMark === 'bestseller') return matchesSearch && product.isBestSeller;
    if (filterMark === 'mditems') return matchesSearch && product.isMDItemsLive;
    return matchesSearch;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterMark]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Product Marking Management</h1>

      {/* Success Message */}
      {successMessage && (
        <div className={`mb-4 p-4 rounded-lg ${successMessage.startsWith('Error') ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-green-100 text-green-800 border border-green-200'}`}>
          <div className="flex items-center gap-2">
            <span>{successMessage.startsWith('Error') ? '❌' : '✅'}</span>
            <span>{successMessage}</span>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Search Products</label>
            <input
              type="text"
              placeholder="Search by name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Filter by Mark</label>
            <select
              value={filterMark}
              onChange={(e) => setFilterMark(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="all">All Products</option>
              <option value="special">Specials</option>
              <option value="trending">Trending Now</option>
              <option value="bestseller">Best Sellers</option>
              <option value="mditems">MD Items Live</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-300">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold">Product</th>
                <th className="px-4 py-3 text-left text-sm font-semibold">SKU</th>
                <th className="px-4 py-3 text-center text-sm font-semibold">Specials</th>
                <th className="px-4 py-3 text-center text-sm font-semibold">Trending</th>
                <th className="px-4 py-3 text-center text-sm font-semibold">Best Seller</th>
                <th className="px-4 py-3 text-center text-sm font-semibold">MD Items</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {currentProducts.map((product: any) => (
                <tr key={product._id} className="hover:bg-gray-50 border-b border-gray-300 transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {product.mainImageUrl && (
                        <img
                          src={product.mainImageUrl}
                          alt={product.productName}
                          className="w-12 h-12 rounded object-cover"
                        />
                      )}
                      <div>
                        <div className="font-medium">{product.productName}</div>
                        <div className="text-sm text-gray-500">{product.seller?.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{product.productSKU}</td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleMarkToggle(product._id, 'isSpecial', product.isSpecial, product.productName)}
                      disabled={loadingProductId === product._id}
                      className={`px-3 cursor-pointer py-1 rounded-full text-sm font-medium transition relative ${
                        product.isSpecial
                          ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      } ${loadingProductId === product._id ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {loadingProductId === product._id ? (
                        <span className="flex items-center gap-1">
                          <span className="animate-spin">⏳</span>
                        </span>
                      ) : (
                        <span>{product.isSpecial ? '⭐ Special' : 'Mark'}</span>
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleMarkToggle(product._id, 'isTrending', product.isTrending, product.productName)}
                      disabled={loadingProductId === product._id}
                      className={`px-3 cursor-pointer py-1 rounded-full text-sm font-medium transition ${
                        product.isTrending
                          ? 'bg-pink-100 text-pink-800 hover:bg-pink-200'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      } ${loadingProductId === product._id ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {loadingProductId === product._id ? (
                        <span className="flex items-center gap-1">
                          <span className="animate-spin">⏳</span>
                        </span>
                      ) : (
                        <span>{product.isTrending ? '🔥 Trending' : 'Mark'}</span>
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleMarkToggle(product._id, 'isBestSeller', product.isBestSeller, product.productName)}
                      disabled={loadingProductId === product._id}
                      className={`px-3 cursor-pointer py-1 rounded-full text-sm font-medium transition ${
                        product.isBestSeller
                          ? 'bg-green-100 text-green-800 hover:bg-green-200'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      } ${loadingProductId === product._id ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {loadingProductId === product._id ? (
                        <span className="flex items-center gap-1">
                          <span className="animate-spin">⏳</span>
                        </span>
                      ) : (
                        <span>{product.isBestSeller ? '🏆 Best' : 'Mark'}</span>
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleMarkToggle(product._id, 'isMDItemsLive', product.isMDItemsLive, product.productName)}
                      disabled={loadingProductId === product._id}
                      className={`px-3 cursor-pointer py-1 rounded-full text-sm font-medium transition ${
                        product.isMDItemsLive
                          ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      } ${loadingProductId === product._id ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {loadingProductId === product._id ? (
                        <span className="flex items-center gap-1">
                          <span className="animate-spin">⏳</span>
                        </span>
                      ) : (
                        <span>{product.isMDItemsLive ? '🔴 Live' : 'Mark'}</span>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No products found matching your criteria
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {startIndex + 1} to {Math.min(endIndex, filteredProducts.length)} of {filteredProducts.length} products
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 cursor-pointer py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            {/* Page numbers */}
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                // Show first, last, current, and adjacent pages
                if (
                  page === 1 ||
                  page === totalPages ||
                  (page >= currentPage - 1 && page <= currentPage + 1)
                ) {
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 cursor-pointer py-2 border border-gray-300 rounded-lg ${
                        currentPage === page
                          ? 'bg-blue-600 text-white'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  );
                } else if (
                  page === currentPage - 2 ||
                  page === currentPage + 2
                ) {
                  return <span key={page} className="px-2 py-2">...</span>;
                }
                return null;
              })}
            </div>

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-4 cursor-pointer py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
          <div className="text-2xl font-bold text-yellow-800">
            {products.filter((p: any) => p.isSpecial).length}
          </div>
          <div className="text-sm text-yellow-600">Specials</div>
        </div>
        <div className="bg-pink-50 rounded-lg p-4 border border-pink-200">
          <div className="text-2xl font-bold text-pink-800">
            {products.filter((p: any) => p.isTrending).length}
          </div>
          <div className="text-sm text-pink-600">Trending</div>
        </div>
        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <div className="text-2xl font-bold text-green-800">
            {products.filter((p: any) => p.isBestSeller).length}
          </div>
          <div className="text-sm text-green-600">Best Sellers</div>
        </div>
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <div className="text-2xl font-bold text-blue-800">
            {products.filter((p: any) => p.isMDItemsLive).length}
          </div>
          <div className="text-sm text-blue-600">MD Items Live</div>
        </div>
      </div>
    </div>
  );
};

export default AdminProductMarking;