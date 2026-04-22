
// import { useParams } from "react-router-dom";
// import RecentOrderStatus from "../components/Dashboard/RecentOrderStatus";
// import OrderStatusTracker from "../components/ProductDetails/OrderStatusTracker";
// import PaymentInformation from "../components/ProductDetails/PaymentInformation";
// import ShippingInformation from "../components/ProductDetails/ShippingInformation";
// import HelpCard from "../components/ProductDetails/HelpCard";
// import { Spinner } from "@/components/ui/spinner";
// import { useTrackByOrderNumberQuery } from "@/Redux/Features/Order/Order.api";

// const OrderDetails = () => {
//   const { id } = useParams<{ id: string }>();

//   const { data: orderData, isLoading } = useTrackByOrderNumberQuery({ id });

//   if (isLoading) {
//     return (
//       <div className="min-h-40 grid place-content-center">
//         <Spinner />
//       </div>
//     );
//   }

//   if (!orderData?.data) {
//     return <p className="text-center mt-10 text-gray-500">Order not found.</p>;
//   }

//   const order = orderData.data;

//   return (
//     <div className="space-y-6">
//       {/* Recent Order Status */}
//       <RecentOrderStatus data={order} />

//       {/* Order Tracker */}
//       <OrderStatusTracker data={order} />

//       {/* Left & Right Sections */}
//       <div className="flex flex-col lg:flex-row gap-4">
//         <div className="w-full lg:w-1/2">
//           <ShippingInformation shippingData={order.shipping} />
//         </div>
//         <div className="w-full lg:w-1/2 space-y-4">
//           <PaymentInformation paymentData={order.payment} />
//           <HelpCard />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default OrderDetails;





// import { useParams } from "react-router-dom";
// import RecentOrderStatus from "../components/Dashboard/RecentOrderStatus";
// import HelpCard from "../components/ProductDetails/HelpCard";
// import OrderStatusTracker from "../components/ProductDetails/OrderStatusTracker";
// import PaymentInformation from "../components/ProductDetails/PaymentInformation";
// import ShippingInformation from "../components/ProductDetails/ShippingInformation";
// import { Spinner } from "@/components/ui/spinner";
// import { useGetRecentOrdersAdminAndVendorQuery, useTrackByOrderNumberQuery } from "@/Redux/Features/Order/Order.api";

// const OrderDetails = () => {
//   const { id } = useParams();
// console.log(id)
//   // Fetch order by ID
//   const { data: orderData, isLoading: isOrderLoading } = useTrackByOrderNumberQuery({ id });
// console.log(orderData)
//   // Fetch recent orders
//   const { data: recentOrdersData } = useGetRecentOrdersAdminAndVendorQuery({id});
// console.log(recentOrdersData)
//   if (isOrderLoading) {
//     return (
//       <div className="min-h-40 grid place-content-center">
//         <Spinner />
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       {/* Recent Order Status */}
//       <RecentOrderStatus data={orderData?.data} />

//       {/* Order Tracker */}
//       <OrderStatusTracker data={orderData?.data} />

//       {/* Left and Right Sections */}
//       <div className="flex flex-col lg:flex-row gap-4">
//         {/* Left side */}
//         <div className="w-full lg:w-1/2">
//           <ShippingInformation shippingData={orderData?.data?.shipping} />
//         </div>

//         {/* Right side */}
//         <div className="w-full lg:w-1/2 space-y-4">
//           <PaymentInformation paymentData={orderData?.data?.payment} />
//           <HelpCard />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default OrderDetails;









import { useParams } from "react-router-dom";
import RecentOrderStatus from "../components/Dashboard/RecentOrderStatus";
import OrderStatusTracker from "../components/ProductDetails/OrderStatusTracker";
import ShippingInformation from "../components/ProductDetails/ShippingInformation";
import { useTrackOrderByNumberQuery } from "@/Redux/Features/Order/Order.api";
import { Spinner } from "@/components/ui/spinner";

const OrderDetails = () => {
  const { id } = useParams();
  const { data, isLoading, error } = useTrackOrderByNumberQuery(id!);

  if (isLoading) {
    return (
      <div className="min-h-screen grid place-content-center">
        <Spinner />
      </div>
    );
  }

  if (error || !data?.data) {
    return (
      <div className="min-h-screen grid place-content-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Not Found</h2>
          <p className="text-gray-600">Unable to load order details</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-4 xs:py-5 sm:py-6 lg:py-8">
      <div className="mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 max-w-7xl">
        <RecentOrderStatus data={data.data} />
        <OrderStatusTracker data={data.data} />
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="w-full">
            <ShippingInformation data={data.data} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;