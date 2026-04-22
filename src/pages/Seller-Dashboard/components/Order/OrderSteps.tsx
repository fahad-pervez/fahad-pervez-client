import { Check, Package, Truck, Home, X } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { Spinner } from '@/components/ui/spinner';
import { useGetOrderByIdQuery } from '@/Redux/Features/Order/Order.api';

export default function OrderSteps() {
  const { id } = useParams();
  const { data, isLoading } = useGetOrderByIdQuery(id!);

  if (isLoading)
    return (
      <p className="text-center min-h-20 grid place-content-center">
        <Spinner />
      </p>
    );

  const orderData = data?.data;
  const status: string = orderData?.status;

  // Helper to get status date from statusHistory
  const getStatusDate = (statusName: string) => {
    const historyItem = orderData?.statusHistory?.find(
      (item: any) => item.status === statusName
    );
    return historyItem?.timestamp
      ? new Date(historyItem.timestamp).toLocaleString()
      : 'N/A';
  };

  // Define steps
  const baseSteps = [
    {
      icon: Check,
      title: 'Order placed',
      key: 'PENDING',
      date: new Date(orderData?.createdAt).toLocaleString(),
    },
    {
      icon: Package,
      title: 'Preparing for shipment',
      key: 'PREPARING_FOR_SHIPMENT',
      date: getStatusDate('PREPARING_FOR_SHIPMENT'),
    },
    {
      icon: Truck,
      title: 'Out for delivery',
      key: 'OUT_FOR_DELIVERY',
      date: getStatusDate('OUT_FOR_DELIVERY'),
    },
    {
      icon: Home,
      title: 'Delivered',
      key: 'DELIVERED',
      date: orderData?.actualDeliveryDate
        ? new Date(orderData.actualDeliveryDate).toLocaleString()
        : 'Estimate TBD',
    },
  ];

  // If cancelled, add cancelled step
  if (status === 'CANCELLED') {
    baseSteps.push({
      icon: X,
      title: 'Cancelled',
      key: 'CANCELLED',
      date: getStatusDate('CANCELLED'),
    });
  }

  // Map status to step display
  const steps = baseSteps.map((step) => {
    if (status === 'CANCELLED') {
      // All previous steps disabled, last step cancelled
      if (step.key === 'CANCELLED')
        return { ...step, displayStatus: 'cancelled', color: 'red' };
      return { ...step, displayStatus: 'disabled', color: 'gray' };
    } else {
      // Normal flow
      let displayStatus: 'completed' | 'active' | 'pending' = 'pending';

      // Order: PENDING -> CONFIRMED -> PREPARING_FOR_SHIPMENT -> OUT_FOR_DELIVERY -> DELIVERED
      const statusOrder = [
        'PENDING',
        'CONFIRMED',
        'PREPARING_FOR_SHIPMENT',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
      ];
      const currentIndex = statusOrder.indexOf(status);
      const stepIndex = statusOrder.indexOf(step.key);

      if (step.key === 'PENDING') {
        displayStatus = 'completed';
      } else if (stepIndex <= currentIndex) {
        displayStatus = 'completed';
      } else if (stepIndex === currentIndex + 1) {
        displayStatus = 'active';
      } else {
        displayStatus = 'pending';
      }

      return {
        ...step,
        displayStatus,
        color:
          displayStatus === 'completed'
            ? 'purple'
            : displayStatus === 'active'
              ? 'orange'
              : 'gray',
      };
    }
  });

  const isCancelled = status === 'CANCELLED';

  // Track step-by-step progress by finding the last index that is completed, active, or cancelled
  let progressIndex = -1;
  for (let i = steps.length - 1; i >= 0; i--) {
    if (
      steps[i].displayStatus === 'completed' ||
      steps[i].displayStatus === 'active' ||
      steps[i].displayStatus === 'cancelled'
    ) {
      progressIndex = i;
      break;
    }
  }

  const progressPercentage =
    steps.length > 1 ? (progressIndex / (steps.length - 1)) * 100 : 0;

  return (
    <div className="w-full bg-white p-6 sm:p-8 mt-6 border border-gray-100 rounded-2xl">
      <h2 className="text-2xl font-medium text-gray-900 mb-4 sm:mb-8">
        Order status
      </h2>
      <div className="border-t border-gray-200 mb-8 sm:mb-12"></div>

      {/* Desktop / Tablet */}
      <div className="hidden sm:block">
        {/* progress */}
        <div className="flex items-start justify-between relative ">
          <div
            className={`absolute top-6 left-[180px] right-[180px] h-1.5 bg-gray-200 overflow-hidden`}
          >
            <div
              className={`h-full transition-all duration-1000 ease-in-out ${isCancelled ? 'bg-red-500' : 'bg-purple-600'
                }`}
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>

          {steps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = step.displayStatus === 'completed';
            const isActive = step.displayStatus === 'active';
            const isCancelled = step.displayStatus === 'cancelled';
            const isDisabled = step.displayStatus === 'disabled';

            return (
              <div key={index} className="flex flex-col items-center flex-1 relative z-10">
                <div
                  className={`w-[50px] h-[50px] rounded-full flex items-center justify-center mb-4 ${isCancelled
                      ? 'bg-red-500'
                      : isCompleted
                        ? 'bg-purple-600'
                        : isActive
                          ? 'bg-orange-400'
                          : 'bg-gray-300'
                    }`}
                >
                  <Icon className="w-6 h-6 text-white" strokeWidth={2.5} />
                </div>
                <div
                  className={`text-center mb-2 text-lg ${isDisabled ? 'text-gray-400' : 'text-gray-900'
                    }`}
                >
                  {step.title}
                </div>
                <div
                  className={`text-center text-sm ${isDisabled ? 'text-gray-400' : 'text-gray-600'
                    }`}
                >
                  {step.date}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile */}
      <div className="sm:hidden">
        <div className="relative pl-10">
          <div className="absolute left-[30px] top-[30px] bottom-[30px] w-0.5 bg-gray-200 overflow-hidden">
            <div
              className={`w-full transition-all duration-1000 ease-in-out ${isCancelled ? 'bg-red-500' : 'bg-purple-600'
                }`}
              style={{ height: `${progressPercentage}%` }}
            ></div>
          </div>
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = step.displayStatus === 'completed';
            const isActive = step.displayStatus === 'active';
            const isCancelled = step.displayStatus === 'cancelled';
            const isDisabled = step.displayStatus === 'disabled';

            return (
              <div
                key={index}
                className={`flex items-start gap-4 relative ${index !== steps.length - 1 ? 'mb-8' : ''
                  }`}
              >
                <div
                  className={`w-[60px] h-[60px] rounded-full flex items-center justify-center shrink-0 relative z-10 ${isCancelled
                      ? 'bg-red-500'
                      : isCompleted
                        ? 'bg-purple-600'
                        : isActive
                          ? 'bg-orange-400'
                          : 'bg-gray-300'
                    }`}
                >
                  <Icon className="w-6 h-6 text-white" strokeWidth={2.5} />
                </div>
                <div className="flex-1 pt-2">
                  <div
                    className={`mb-1 font-semibold ${isDisabled ? 'text-gray-400' : 'text-gray-900'
                      }`}
                  >
                    {step.title}
                  </div>
                  <div
                    className={`text-sm ${isDisabled ? 'text-gray-400' : 'text-gray-600'}`}
                  >
                    {step.date}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}