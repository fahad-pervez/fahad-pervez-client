import { useState } from "react";
import {
  CheckCircle,
  XCircle,
  Eye,
  Mail,
  Phone,
  Building,
  MapPin,
  Calendar,
  FileText,
  DollarSign,
  Package,
  Truck,
  X,
  Download
} from "lucide-react";
import {
  useGetPendingSellersQuery,
  useVerifyVendorMutation,
  useDeleteUserMutation
} from "@/Redux/Features/user/user.api";
import { UserFormData } from "@/types/SellerDashboardTypes/SettingsTypes";
import toast from "react-hot-toast";
import { formatHumanReadableDate } from "@/utils/dateHelpers";

const PendingSellers = () => {
  const [selectedSeller, setSelectedSeller] = useState<UserFormData | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [actionType, setActionType] = useState<"approve" | "reject" | null>(null);

  const { data: pendingSellersData, isLoading, isError } = useGetPendingSellersQuery();
  const [verifyVendor, { isLoading: isApproving }] = useVerifyVendorMutation();
  const [deleteUser, { isLoading: isRejecting }] = useDeleteUserMutation();

  const pendingSellers = pendingSellersData?.data || [];
  const crDocUrl = selectedSeller?.CRDocumentsSignedUrl || selectedSeller?.CRDocuments;
  const contractUrl = selectedSeller?.vendorContractSignedUrl || selectedSeller?.vendorContract;

  const handleViewDetails = (seller: UserFormData) => {
    setSelectedSeller(seller);
    setShowModal(true);
    setActionType(null);
  };

  const handleApprove = async (sellerId: string) => {
    try {
      await verifyVendor(sellerId).unwrap();
      toast.success("Seller approved successfully!");
      setShowModal(false);
      setSelectedSeller(null);
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to approve seller");
    }
  };

  const handleReject = async (sellerId: string) => {
    if (!confirm("Are you sure you want to reject this seller? This action cannot be undone.")) {
      return;
    }

    try {
      await deleteUser(sellerId).unwrap();
      toast.success("Seller rejected and removed successfully!");
      setShowModal(false);
      setSelectedSeller(null);
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to reject seller");
    }
  };

  const handleAction = (seller: UserFormData, action: "approve" | "reject") => {
    setSelectedSeller(seller);
    setActionType(action);
  };

  const confirmAction = () => {
    if (!selectedSeller) return;

    if (actionType === "approve") {
      handleApprove(selectedSeller._id!);
    } else if (actionType === "reject") {
      handleReject(selectedSeller._id!);
    }
    setActionType(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-gray-600">Loading pending sellers...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center max-w-md">
          <p className="text-red-600 font-medium">Failed to load pending sellers</p>
          <p className="text-red-500 text-sm mt-1">Please try refreshing the page</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-6 md:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Pending Seller Applications
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Review and approve seller registration requests
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-gray-500 uppercase tracking-wide">Pending</p>
              <p className="text-2xl font-bold text-amber-600">
                {pendingSellers.length}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6 md:px-8 md:py-8">
        {pendingSellers.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="text-gray-400" size={32} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Pending Applications
            </h3>
            <p className="text-gray-500">
              All seller applications have been reviewed.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pendingSellers.map((seller) => (
              <div
                key={seller._id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                {/* Seller Info */}
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center shrink-0">
                    <Building className="text-indigo-600" size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {seller.businessName || seller.name}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">{seller.email}</p>
                  </div>
                </div>

                {/* Quick Info */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail size={16} className="shrink-0" />
                    <span className="truncate">{seller.email}</span>
                  </div>
                  {seller.phone && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone size={16} className="shrink-0" />
                      <span>{seller.phone}</span>
                    </div>
                  )}
                  {seller.country && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin size={16} className="shrink-0" />
                      <span>{seller.country}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar size={16} className="shrink-0" />
                    <span>
                      Applied {formatHumanReadableDate(seller.createdAt as string)}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleViewDetails(seller)}
                    className="flex-1 cursor-pointer px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                  >
                    <Eye size={18} />
                    View
                  </button>
                  <button
                    onClick={() => handleAction(seller, "approve")}
                    disabled={isApproving}
                    className="flex-1 cursor-pointer px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={18} />
                    Approve
                  </button>
                  <button
                    onClick={() => handleAction(seller, "reject")}
                    disabled={isRejecting}
                    className="px-4 cursor-pointer py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                  >
                    <XCircle size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Details Modal */}
      {showModal && selectedSeller && (
        <div className="fixed inset-0 backdrop-blur-lg bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Seller Application Details</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Personal Information */}
              <section>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Building className="text-indigo-600" size={20} />
                  Personal Information
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4">
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Name</p>
                    <p className="font-medium text-gray-900">{selectedSeller.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Email</p>
                    <p className="font-medium text-gray-900">{selectedSeller.email}</p>
                  </div>
                  {selectedSeller.phone && (
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Phone</p>
                      <p className="font-medium text-gray-900">{selectedSeller.phone}</p>
                    </div>
                  )}
                  {selectedSeller.country && (
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Country</p>
                      <p className="font-medium text-gray-900">{selectedSeller.country}</p>
                    </div>
                  )}
                </div>
              </section>

              {/* Business Information */}
              <section>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <FileText className="text-indigo-600" size={20} />
                  Business Information
                </h3>
                <div className="space-y-3 bg-gray-50 rounded-lg p-4">
                  {selectedSeller.businessName && (
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Business Name</p>
                      <p className="font-medium text-gray-900">{selectedSeller.businessName}</p>
                    </div>
                  )}
                  {selectedSeller.businessCRNumber && (
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">CR Number</p>
                      <p className="font-medium text-gray-900">{selectedSeller.businessCRNumber}</p>
                    </div>
                  )}
                  {selectedSeller.businessType && (
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Business Type</p>
                      <p className="font-medium text-gray-900">{selectedSeller.businessType}</p>
                    </div>
                  )}
                  {selectedSeller.businessDescription && (
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Business Description</p>
                      <p className="font-medium text-gray-900">{selectedSeller.businessDescription}</p>
                    </div>
                  )}
                  {selectedSeller.taxId && (
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Tax ID</p>
                      <p className="font-medium text-gray-900">{selectedSeller.taxId}</p>
                    </div>
                  )}
                </div>
              </section>

              {/* Documents Section - THIS WAS MISSING! */}
              {(crDocUrl || selectedSeller.vendorSignature || contractUrl) && (
                <section>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FileText className="text-indigo-600" size={20} />
                    Documents
                  </h3>
                  <div className="space-y-3 bg-gray-50 rounded-lg p-4">
                    {crDocUrl && (
                      <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <FileText className="text-blue-600" size={20} />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">CR Documents</p>
                            <p className="text-xs text-gray-500">Commercial Registration</p>
                          </div>
                        </div>
                        <a
                          href={crDocUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                          <Download size={16} />
                          View
                        </a>
                      </div>
                    )}
                    {selectedSeller.vendorSignature && (
                      <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <FileText className="text-green-600" size={20} />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">Vendor Signature</p>
                            <p className="text-xs text-gray-500">Digital Signature</p>
                          </div>
                        </div>
                        <a
                          href={selectedSeller.vendorSignature}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                          <Download size={16} />
                          View
                        </a>
                      </div>
                    )}
                    {contractUrl && (
                      <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <FileText className="text-purple-600" size={20} />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">Vendor Contract</p>
                            <p className="text-xs text-gray-500">Signed Agreement</p>
                          </div>
                        </div>
                        <a
                          href={contractUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                          <Download size={16} />
                          View
                        </a>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Product Categories */}
              {selectedSeller.productCategory && selectedSeller.productCategory.length > 0 && (
                <section>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Package className="text-indigo-600" size={20} />
                    Product Categories
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedSeller.productCategory.map((category, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium"
                      >
                        {category}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {/* Shipping Locations */}
              {selectedSeller.shippingLocation && selectedSeller.shippingLocation.length > 0 && (
                <section>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Truck className="text-indigo-600" size={20} />
                    Shipping Locations
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedSeller.shippingLocation.map((location, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium"
                      >
                        {location}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {/* Payment Information */}
              {selectedSeller.paymentMethod && (
                <section>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <DollarSign className="text-indigo-600" size={20} />
                    Payment Information
                  </h3>
                  <div className="space-y-3 bg-gray-50 rounded-lg p-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Payment Method</p>
                      <p className="font-medium text-gray-900">{selectedSeller.paymentMethod}</p>
                    </div>
                    {selectedSeller.bankAccountHolderName && (
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Account Holder Name</p>
                        <p className="font-medium text-gray-900">{selectedSeller.bankAccountHolderName}</p>
                      </div>
                    )}
                    {selectedSeller.bankAccountNumber && (
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Account Number</p>
                        <p className="font-medium text-gray-900">{selectedSeller.bankAccountNumber}</p>
                      </div>
                    )}
                    {selectedSeller.bankRoutingNumber && (
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Routing Number</p>
                        <p className="font-medium text-gray-900">{selectedSeller.bankRoutingNumber}</p>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Store Description */}
              {selectedSeller.storeDescription && (
                <section>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Store Description</h3>
                  <p className="text-gray-700 bg-gray-50 rounded-lg p-4">
                    {selectedSeller.storeDescription}
                  </p>
                </section>
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="cursor-pointer flex-1 px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => handleReject(selectedSeller._id!)}
                disabled={isRejecting}
                className="flex-1 cursor-pointer px-6 py-3 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <XCircle size={20} />
                {isRejecting ? "Rejecting..." : "Reject"}
              </button>
              <button
                onClick={() => handleApprove(selectedSeller._id!)}
                disabled={isApproving}
                className="flex-1 cursor-pointer px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <CheckCircle size={20} />
                {isApproving ? "Approving..." : "Approve"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {actionType && selectedSeller && (
        <div className="fixed inset-0 backdrop-blur-lg bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center gap-4 mb-4">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center ${actionType === "approve" ? "bg-green-100" : "bg-red-100"
                  }`}
              >
                {actionType === "approve" ? (
                  <CheckCircle className="text-green-600" size={24} />
                ) : (
                  <XCircle className="text-red-600" size={24} />
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {actionType === "approve" ? "Approve Seller?" : "Reject Seller?"}
                </h3>
                <p className="text-sm text-gray-500">
                  {selectedSeller.businessName || selectedSeller.name}
                </p>
              </div>
            </div>
            <p className="text-gray-600 mb-6">
              {actionType === "approve"
                ? "This seller will be able to start listing products and receiving orders."
                : "This action will permanently remove this seller application. This cannot be undone."}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setActionType(null)}
                className="flex-1 cursor-pointer px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmAction}
                disabled={isApproving || isRejecting}
                className={`flex-1 cursor-pointer px-4 py-2 font-medium rounded-lg transition-colors disabled:opacity-50 ${actionType === "approve"
                  ? "bg-green-600 text-white hover:bg-green-700"
                  : "bg-red-600 text-white hover:bg-red-700"
                  }`}
              >
                {isApproving || isRejecting ? "Processing..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PendingSellers;
