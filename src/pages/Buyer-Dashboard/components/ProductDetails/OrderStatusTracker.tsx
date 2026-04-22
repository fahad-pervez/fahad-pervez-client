import { Order } from '@/types/OrderTypes';
import { Check, Package, Truck, Home } from 'lucide-react';

export default function OrderStatusTracker({ data }: { data?: Order }) {
  if (!data) {
    return (
      <div className="w-full bg-white p-6 sm:p-8 border-gray-100 border rounded-md">
        <h2 className="text-2xl sm:text-2xl font-medium text-gray-900">
          Recent order status
        </h2>
        <p className="mt-4 text-gray-600">No recent orders found.</p>
      </div>
    );
  }

  const {
    status,
    createdAt,
    actualDeliveryDate,
    estimatedDeliveryDate,
    updatedAt,
  } = data;

  // Date formatting helper
  const formatDate = (dateStr?: string | null) =>
    dateStr
      ? new Date(dateStr).toLocaleString('en-US', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      : '—';

  // Build dynamic steps based on order data
  const steps = [
    {
      icon: Check,
      title: 'Order placed',
      date: formatDate(createdAt),
      status: 'completed',
      color: 'purple',
    },
    {
      icon: Package,
      title: 'Preparing for shipment',
      date: formatDate(updatedAt),
      status:
        status === 'PENDING' || status === 'PROCESSING' || status === 'CONFIRMED'
          ? 'active'
          : status === 'SHIPPED' || status === 'DELIVERED'
          ? 'completed'
          : 'pending',
      color: 'orange',
    },
    {
      icon: Truck,
      title: 'Out for delivery',
      date: formatDate(estimatedDeliveryDate),
      status:
        status === 'SHIPPED' || status === 'DELIVERED'
          ? 'active'
          : 'pending',
      color: 'gray',
    },
    {
      icon: Home,
      title: 'Delivered',
      date: formatDate(actualDeliveryDate),
      status: status === 'DELIVERED' ? 'completed' : 'pending',
      color: 'gray',
    },
  ];

  const isCancelled = status === 'CANCELLED';

  // Calculate step-by-step progress by finding the last index that is either completed or active
  let progressIndex = -1;
  for (let i = steps.length - 1; i >= 0; i--) {
    if (steps[i].status === 'completed' || steps[i].status === 'active') {
      progressIndex = i;
      break;
    }
  }

  const progressPercentage =
    steps.length > 1 ? (progressIndex / (steps.length - 1)) * 100 : 0;

  return (
    <div className="w-full bg-white p-6 sm:p-8 mt-6 border-gray-100 border rounded-md">
      {/* Title */}
      <h2 className="text-2xl font-medium text-gray-900 mb-4 sm:mb-8">
        Order status
      </h2>

      {/* Border line */}
      <div className="border-t border-gray-200 mb-8 sm:mb-12 border"></div>

      {/* Status Timeline */}
      <div className="relative">
        {/* Desktop View */}
        <div className="hidden sm:block">
          <div className="flex items-start justify-between relative">
            {/* Connecting Line */}
            {/* progress bar  */}
            <div className="absolute top-[25px] left-[120px] right-[120px] h-1.5 bg-gray-200 overflow-hidden">
              <div
                className={`h-full transition-all duration-1000 ease-in-out ${
                  isCancelled ? 'bg-red-500' : 'bg-purple-600'
                }`}
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>

            {steps.map((step, index) => {
              const Icon = step.icon;
              const isCompleted = step.status === 'completed';
              const isActive = step.status === 'active';

              return (
                <div
                  key={index}
                  className="flex flex-col items-center flex-1 relative z-10 "
                >
                  <div
                    className={`w-[50px] h-[50px] rounded-full flex items-center justify-center mb-4 ${
                      isCompleted
                        ? 'bg-purple-600'
                        : isActive
                        ? 'bg-orange-400'
                        : 'bg-gray-400'
                    }`}
                  >
                    <Icon className="w-6 h-6 text-white" strokeWidth={2.5} />
                  </div>

                  <div className="text-center font-sm text-gray-900 mb-2 text-lg lg:text-lg">
                    {step.title}
                  </div>

                  <div className="text-center text-gray-600 text-sm lg:text-md">
                    {step.date}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile View */}
        <div className="sm:hidden">
          <div className="relative pl-10">
            {/* Vertical Line - Fixed to not extend beyond first and last */}
            <div className="absolute left-[30px] top-[60px] bottom-[60px] w-0.5 bg-gray-200 overflow-hidden">
              <div
                className={`w-full transition-all duration-1000 ease-in-out ${
                  isCancelled ? 'bg-red-500' : 'bg-purple-600'
                }`}
                style={{ height: `${progressPercentage}%` }}
              ></div>
            </div>

            {steps.map((step, index) => {
              const Icon = step.icon;
              const isCompleted = step.status === 'completed';
              const isActive = step.status === 'active';

              return (
                <div
                  key={index}
                  className={`flex items-start gap-4 relative ${
                    index !== steps.length - 1 ? 'mb-8' : ''
                  }`}
                >
                  <div
                    className={`w-[60px] h-[60px] rounded-full flex items-center justify-center shrink-0 relative z-10 ${
                      isCompleted
                        ? 'bg-purple-600'
                        : isActive
                        ? 'bg-orange-400'
                        : 'bg-gray-400'
                    }`}
                  >
                    <Icon className="w-6 h-6 text-white" strokeWidth={2.5} />
                  </div>

                  <div className="flex-1 pt-2">
                    <div className="font-semibold text-gray-900 mb-1">
                      {step.title}
                    </div>
                    <div className="text-gray-600 text-sm">{step.date}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}














// // import { Order } from "@/types/OrderTypes";
// // import { Check, Package, Truck, Home } from "lucide-react";

// // export default function OrderStatusTracker({ data }: { data?: Order }) {
// //   if (!data) return null;

// //   const steps = [
// //     { icon: Check, title: "Order placed", date: new Date(data.createdAt).toLocaleString(), status: data.status === "placed" ? "active" : "completed" },
// //     { icon: Package, title: "Preparing for shipment", date: "", status: data.status === "preparing" ? "active" : "pending" },
// //     { icon: Truck, title: "Out for delivery", date: "", status: data.status === "shipped" ? "active" : "pending" },
// //     { icon: Home, title: "Delivered", date: data.actualDeliveryDate ? new Date(data.actualDeliveryDate).toLocaleDateString() : "", status: data.status === "delivered" ? "completed" : "pending" },
// //   ];

// //   return (
// //     <div className="w-full bg-white p-6 sm:p-8 mt-6 border-gray-100 border rounded-md">
// //       <h2 className="text-2xl font-medium text-gray-900 mb-4">Order status</h2>
// //       <div className="border-t border-gray-200 mb-8"></div>

// //       <div className="hidden sm:flex justify-between relative">
// //         <div className="absolute top-[30px] left-[30px] right-[30px] h-1.5 bg-gray-200"></div>
// //         {steps.map((step, i) => {
// //           const Icon = step.icon;
// //           const isCompleted = step.status === "completed";
// //           const isActive = step.status === "active";
// //           return (
// //             <div key={i} className="flex flex-col items-center relative z-10">
// //               <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${isCompleted ? "bg-purple-600" : isActive ? "bg-orange-400" : "bg-gray-400"}`}>
// //                 <Icon className="w-6 h-6 text-white" />
// //               </div>
// //               <div className="text-center font-sm text-gray-900">{step.title}</div>
// //               <div className="text-center text-gray-600 text-sm">{step.date}</div>
// //             </div>
// //           );
// //         })}
// //       </div>
// //     </div>
// //   );
// // }




// import { Order } from '@/types/OrderTypes';
// import { Check, Package, Truck, Home } from 'lucide-react';

// export default function OrderStatusTracker({data}: {data?:Order}) {
//   if(!data){
//   return <div className="w-full bg-white p-6 sm:p-8 border-gray-100 border-1 rounded-md">
//     <h2 className="text-2xl sm:text-2xl font-medium text-gray-900">
//       Recent order status
//     </h2>
//     <p className="mt-4 text-gray-600">No recent orders found.</p>
//   </div>
// }
// //   const {_id,status,
// // orderNumber,
// // createdAt,
// // actualDeliveryDate,
// // grandTotal,
// // products,
// // shippingMethodId} = data
  
//   const {
   
//   status,
//   orderNumber,
  
//   grandTotal,
//   products,
//   shippingMethodId,
 
//   shippingAddress,
// } = data;

// // You can also destructure nested fields if needed:
// const {
   
//   name: shippingName,
   
// } = shippingMethodId || {};

// const {
//   fullName,
  
// } = shippingAddress || {};

 

// // Example usage
// console.log({
//   orderNumber,
//   status,
//   grandTotal,
//   shippingName,
//   fullName,
//   productsCount: products?.length,
// });

  
//   const steps = [
//     {
//       icon: Check,
//       title: 'Order placed',
//       date: '17 june, 2025  3:50 pm',
//       status: 'completed',
//       color: 'purple'
//     },
//     {
//       icon: Package,
//       title: 'Preparing for shipment',
//       date: '17 june, 2025  9:00 pm',
//       status: 'active',
//       color: 'orange'
//     },
//     {
//       icon: Truck,
//       title: 'Out of delivery',
//       date: 'Estimate 21 june, 2025',
//       status: 'pending',
//       color: 'gray'
//     },
//     {
//       icon: Home,
//       title: 'Delivered',
//       date: 'Estimate 21 june, 25',
//       status: 'pending',
//       color: 'gray'
//     }
//   ];

//   return (
//     <div className="w-full bg-white p-6 sm:p-8 mt-6 border-gray-100 border-1 rounded-md">
//       {/* Title */}
//       <h2 className="text-2xl font-medium text-gray-900 mb-4 sm:mb-8">Order status</h2>
      
//       {/* Border line */}
//       <div className="border-t border-gray-200 mb-8 sm:mb-12 border-1"></div>

//       {/* Status Timeline */}
//       <div className="relative">
//         {/* Desktop/Tablet View */}
//         <div className="hidden sm:block">
//           <div className="flex items-start justify-between relative">
//             {/* Connecting Line */}
//             <div className="absolute top-[30px] left-[30px] right-[30px] h-1.5 bg-gray-200"></div>
            
//             {steps.map((step, index) => {
//               const Icon = step.icon;
//               const isCompleted = step.status === 'completed';
//               const isActive = step.status === 'active';
              
//               return (
//                 <div key={index} className="flex flex-col items-center flex-1 relative z-10">
//                   {/* Icon Circle */}
//                   <div className={`w-[50px] h-[50px] rounded-full flex items-center justify-center mb-4 ${
//                     isCompleted 
//                       ? 'bg-purple-600' 
//                       : isActive 
//                       ? 'bg-orange-400' 
//                       : 'bg-gray-400'
//                   }`}>
//                     <Icon className="w-6 h-6 text-white" strokeWidth={2.5} />
//                   </div>
                  
//                   {/* Title */}
//                   <div className="text-center font-sm text-gray-900 mb-2 text-lg lg:text-lg">
//                     {step.title}
//                   </div>
                  
//                   {/* Date */}
//                   <div className="text-center text-gray-600 text-sm lg:text-md">
//                     {step.date}
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </div>

//         {/* Mobile View */}
//         <div className="sm:hidden">
//           <div className="relative pl-10">
//             {/* Vertical Connecting Line */}
//             <div className="absolute left-[30px] top-[30px] bottom-[30px] w-0.5 bg-gray-300"></div>
            
//             {steps.map((step, index) => {
//               const Icon = step.icon;
//               const isCompleted = step.status === 'completed';
//               const isActive = step.status === 'active';
              
//               return (
//                 <div key={index} className={`flex items-start gap-4 relative ${index !== steps.length - 1 ? 'mb-8' : ''}`}>
//                   {/* Icon Circle */}
//                   <div className={`w-[60px] h-[60px] rounded-full flex items-center justify-center flex-shrink-0 relative z-10 ${
//                     isCompleted 
//                       ? 'bg-purple-600' 
//                       : isActive 
//                       ? 'bg-orange-400' 
//                       : 'bg-gray-400'
//                   }`}>
//                     <Icon className="w-6 h-6 text-white" strokeWidth={2.5} />
//                   </div>
                  
//                   {/* Content */}
//                   <div className="flex-1 pt-2">
//                     <div className="font-semibold text-gray-900 mb-1">
//                       {step.title}
//                     </div>
//                     <div className="text-gray-600 text-sm">
//                       {step.date}
//                     </div>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }