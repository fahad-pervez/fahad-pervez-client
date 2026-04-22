import ProductsHeader from "./ProductsHeader";
import ProductStats from "./ProductStats";
import OrderSearchBar from "@/common/OrderSearchBar";
import ProductTable from "./ProductTable";
import { useGetMyProductsQuery } from "@/Redux/Features/products/products.api";
import { useEffect, useState, useMemo } from "react";
import { Product } from "@/types/Product";
import { Spinner } from "@/components/ui/spinner";

const ProductsLandingPage = () => {
  const { data, refetch, isLoading } = useGetMyProductsQuery({});
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    if (data?.data) {
      setProducts(data?.data);
    }
  }, [data, refetch]);

  // Filter products based on search term
  const filteredProducts = useMemo(() => {
    if (!searchTerm.trim()) {
      return products;
    }

    const lowerSearchTerm = searchTerm.toLowerCase();
    return products.filter((product) => {
      const matchesName = product.productName.toLowerCase().includes(lowerSearchTerm);
      const matchesSKU = product.productSKU.toLowerCase().includes(lowerSearchTerm);
      const matchesCompany = product.companyName.toLowerCase().includes(lowerSearchTerm);
      const matchesCategory = product.productCategory?.toString().toLowerCase().includes(lowerSearchTerm);

      return matchesName || matchesSKU || matchesCompany || matchesCategory;
    });
  }, [products, searchTerm]);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <ProductsHeader />
      <ProductStats />
      <OrderSearchBar tableType="Button" onSearch={handleSearch} />
      
      {/* Show search results info */}
      {searchTerm && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span>
            Found {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} matching "{searchTerm}"
          </span>
          <button
            onClick={() => setSearchTerm("")}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Clear search
          </button>
        </div>
      )}

      <ProductTable
        products={filteredProducts}
        totalProduct={filteredProducts.length}
      />
    </div>
  );
};

export default ProductsLandingPage;