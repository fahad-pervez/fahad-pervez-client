import OrderSteps from "./OrderSteps";
import PaymentInformation from "./PyamentInformation";
import RecentOrderStatus from "./RecentOrderStatus";
import ShippingInformation from "./ShippintInfromation";
import UpdateOrderStatus from "./UpdateOrderStatus";
import ProductCurrencyDisplay from "./ProductCurrencyDisplay";
import HelpCard from "./HelpCard";

const OrderTracking = () => {
  return (
    <div className="space-y-6">
      <RecentOrderStatus />
      <OrderSteps />
      <UpdateOrderStatus />
      <ProductCurrencyDisplay />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ShippingInformation />
        <div className="space-y-6">
          <PaymentInformation />
          <HelpCard />
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;