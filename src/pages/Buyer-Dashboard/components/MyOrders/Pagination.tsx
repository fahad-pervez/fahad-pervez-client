import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalOrders: number;
  ordersPerPage: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  currentPage,
  totalPages,
  totalOrders,
  ordersPerPage,
  onPageChange
}: PaginationProps) {
  const startOrder = (currentPage - 1) * ordersPerPage + 1;
  const endOrder = Math.min(currentPage * ordersPerPage, totalOrders);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
      // Scroll to top of orders
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;
    
    if (totalPages <= maxPagesToShow) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Smart pagination with ellipsis
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  return (
    <div className="w-full px-4 py-3 sm:px-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-md text-gray-900 order-2 sm:order-1">
          Showing {startOrder} to {endOrder} of {totalOrders} orders
        </div>

        {/* Right side - Pagination controls */}
        <div className="flex items-center gap-0 border border-gray-600 rounded-md overflow-hidden order-1 sm:order-2">
          {/* Previous Button */}
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`h-9 w-9 flex items-center justify-center border-r border-gray-300 transition-colors ${
              currentPage === 1
                ? 'text-gray-300 cursor-not-allowed bg-white'
                : 'text-gray-600 hover:bg-gray-50 bg-white'
            }`}
          >
            <ChevronLeft className="w-6 h-6 text-[#0082FA]" strokeWidth={2} />
          </button>

          {/* Page Numbers */}
          {getPageNumbers().map((page, index) => (
            page === '...' ? (
              <div
                key={`ellipsis-${index}`}
                className="h-9 min-w-9 px-3 flex items-center justify-center border-r border-gray-600 text-md bg-white text-gray-400"
              >
                ...
              </div>
            ) : (
              <button
                key={page}
                onClick={() => handlePageChange(page as number)}
                className={`h-9 min-w-9 px-3 flex items-center justify-center border-r border-gray-600 text-md transition-colors ${
                  currentPage === page
                    ? 'bg-gray-100 text-gray-900 font-medium'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            )
          ))}

          {/* Next Button */}
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`h-9 w-9 flex items-center justify-center transition-colors ${
              currentPage === totalPages
                ? 'text-gray-300 cursor-not-allowed bg-white'
                : 'text-gray-600 hover:bg-gray-50 bg-white'
            }`}
          >
            <ChevronRight className="w-6 h-6 text-[#0082FA]" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}