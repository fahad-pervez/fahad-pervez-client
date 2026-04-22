import MyRecentOrdersTable from "@/common/RecentOrderTable"
import CartSummary from "../components/Dashboard/CartSummary"
import DashboardStats from "../components/Dashboard/OrderStats"


const Dashboard = () => {
  return (
    <div>
     <DashboardStats/>
     <div className="flex gap-x-4">
      <MyRecentOrdersTable />
     </div>
     <CartSummary/>
    </div>
  )
}

export default Dashboard