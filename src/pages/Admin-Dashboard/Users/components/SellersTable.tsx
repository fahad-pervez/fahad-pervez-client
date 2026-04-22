import { useState } from "react";
import { CheckCircle, XCircle, Eye, X, Building, FileText, DollarSign, Package, Truck, Download } from "lucide-react";
import { UserFormData } from "@/types/SellerDashboardTypes/SettingsTypes";
import { useVerifyVendorMutation, useDeleteUserMutation } from "@/Redux/Features/user/user.api";
import toast from "react-hot-toast";
import { formatHumanReadableDate } from "@/utils/dateHelpers";

interface SellersTableProps {
  data: { data: UserFormData[] };
}

const SellersTable = ({ data }: SellersTableProps) => {
  const [_activeMenu, setActiveMenu] = useState<string | null>(null);
  const [selectedSeller, setSelectedSeller] = useState<UserFormData | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [verifyVendor, { isLoading: isApproving }] = useVerifyVendorMutation();
  const [deleteUser, { isLoading: isRejecting }] = useDeleteUserMutation();

  const crDocUrl = selectedSeller?.CRDocumentsSignedUrl || selectedSeller?.CRDocuments;
  const contractUrl = selectedSeller?.vendorContractSignedUrl || selectedSeller?.vendorContract;

  const sellers = [...(data?.data || [])].sort((a, b) => {
    const dateA = new Date(a.createdAt as string).getTime();
    const dateB = new Date(b.createdAt as string).getTime();
    return dateB - dateA; // Descending order (newest first)
  });

  const handleViewDetails = (seller: UserFormData) => {
    setSelectedSeller(seller);
    setShowModal(true);
  };

  const handleApprove = async (sellerId: string, sellerName: string) => {
    if (!confirm(`Approve seller "${sellerName}"? They will be able to start selling.`)) {
      return;
    }

    try {
      await verifyVendor(sellerId).unwrap();
      toast.success("Seller approved successfully!");
      setActiveMenu(null);
      setShowModal(false);
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to approve seller");
    }
  };

  const handleReject = async (sellerId: string, sellerName: string) => {
    if (!confirm(`Are you sure you want to reject and remove "${sellerName}"? This cannot be undone.`)) {
      return;
    }

    try {
      await deleteUser(sellerId).unwrap();
      toast.success("Seller rejected and removed successfully!");
      setActiveMenu(null);
      setShowModal(false);
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to reject seller");
    }
  };

  if (sellers.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <p className="text-gray-500">No sellers found</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Seller
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Business Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {sellers.map((seller) => (
                <tr key={seller._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center shrink-0">
                        <span className="text-indigo-600 font-semibold text-sm">
                          {seller.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="font-medium text-gray-900">{seller.name}</div>
                        <div className="text-sm text-gray-500">{seller.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {seller.businessName || "N/A"}
                    </div>
                    {seller.businessType && (
                      <div className="text-xs text-gray-500">{seller.businessType}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{seller.phone || "N/A"}</div>
                    <div className="text-xs text-gray-500">{seller.country || "N/A"}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${seller.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                          }`}
                      >
                        {seller.isActive ? "Active" : "Inactive"}
                      </span>
                      {seller.isVerified === false && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                          Pending Approval
                        </span>
                      )}
                      {seller.isVerified === true && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Verified
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatHumanReadableDate(seller.createdAt as string)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-2">
                      {/* Show approve/reject only for unverified sellers */}
                      {seller.isVerified === false ? (
                        <>
                          <button
                            onClick={() => handleApprove(seller._id!, seller.name)}
                            disabled={isApproving}
                            className="inline-flex cursor-pointer items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
                            title="Approve seller"
                          >
                            <CheckCircle size={14} />
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(seller._id!, seller.name)}
                            disabled={isRejecting}
                            className="inline-flex cursor-pointer items-center gap-1 px-3 py-1.5 bg-red-600 text-white text-xs font-medium rounded-md hover:bg-red-700 transition-colors disabled:opacity-50"
                            title="Reject seller"
                          >
                            <XCircle size={14} />
                            Reject
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleViewDetails(seller)}
                          className="inline-flex cursor-pointer items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-md hover:bg-indigo-700 transition-colors"
                        >
                          <Eye size={14} />
                          View
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Seller Details Modal */}
      {showModal && selectedSeller && (
        <div className="fixed inset-0 backdrop-blur-lg bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Seller Details</h2>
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

              {/* Documents */}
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
            <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4">
              <button
                onClick={() => setShowModal(false)}
                className="cursor-pointer w-full px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SellersTable;
