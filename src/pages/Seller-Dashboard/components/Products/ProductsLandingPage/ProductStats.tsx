import Statistics from "@/common/Statistics";
import { useGetMyProductsQuery } from "@/Redux/Features/products/products.api";
import { useMemo } from "react";
import { Product } from "@/types/Product";

const ProductStats = () => {
  const { data } = useGetMyProductsQuery({});

  const stats = useMemo(() => {
    if (!data?.data) {
      return [
        { id: "1", title: "Total Products", value: 0, icon: "📦" },
        { id: "2", title: "Total Stock", value: 0, icon: "📊" },
        { id: "3", title: "Low Stock Items", value: 0, icon: "⚠️" },
        { id: "4", title: "Total Revenue", value: 0, icon: "💰" },
      ];
    }

    const products: Product[] = data.data;
    
    // Calculate total products
    const totalProducts = products.length;

    // Calculate total stock
    const totalStock = products.reduce((sum, product) => sum + product.stock, 0);

    // Calculate low stock items (stock < 40)
    const lowStockItems = products.filter(product => product.stock < 40).length;

    // Calculate total revenue using new countryPricing structure
    const totalRevenue = products.reduce((sum, product) => {
      if (!product.countryPricing || product.countryPricing.length === 0) return sum;
      
      const pricing = product.countryPricing[0]; // Use first country pricing
      const price = pricing.specialPrice || pricing.pricePerUnit || 0;
      return sum + (price * product.stock);
    }, 0);

    return [
      { 
        id: "1",
        title: "Total Products", 
        value: totalProducts, 
        icon: "📦" 
      },
      { 
        id: "2",
        title: "Total Stock", 
        value: totalStock, 
        icon: "📊" 
      },
      { 
        id: "3",
        title: "Low Stock Items", 
        value: lowStockItems, 
        icon: "⚠️"
      },
      { 
        id: "4",
        title: "Potential Revenue", 
        value: totalRevenue, 
        icon: "💰"
      },
    ];
  }, [data]);

  return (
    <div>
      <Statistics items={stats} />
    </div>
  );
};

export default ProductStats;