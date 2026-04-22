// src/pages/admin/PartnersAdmin.tsx
import React, { useState } from 'react';
import {
  useGetAllPartnersQuery,
  useCreatePartnerMutation,
  useUpdatePartnerMutation,
  useDeletePartnerMutation,
} from '@/Redux/Features/partners/partnersApi';
import { toast } from 'sonner';

interface Partner {
  _id: string;
  logo: string;
  name: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const PartnersAdmin: React.FC = () => {
  const { data: partnersData, isLoading } = useGetAllPartnersQuery();
  const [createPartner, { isLoading: isCreating }] = useCreatePartnerMutation();
  const [updatePartner, { isLoading: isUpdating }] = useUpdatePartnerMutation();
  const [deletePartner, { isLoading: isDeleting }] = useDeletePartnerMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    order: 0,
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');

  const partners = partnersData?.data || [];

  const handleOpenModal = (partner?: Partner) => {
    if (partner) {
      setEditingPartner(partner);
      setFormData({
        name: partner.name,
        order: partner.order,
      });
      setLogoPreview(partner.logo);
    } else {
      setEditingPartner(null);
      setFormData({ name: '', order: 0 });
      setLogoPreview('');
    }
    setLogoFile(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPartner(null);
    setFormData({ name: '', order: 0 });
    setLogoFile(null);
    setLogoPreview('');
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formDataToSend = new FormData();
    formDataToSend.append('name', formData.name);
    formDataToSend.append('order', formData.order.toString());
    
    if (logoFile) {
      formDataToSend.append('logo', logoFile);
    }

    try {
      if (editingPartner) {
        await updatePartner({
          id: editingPartner._id,
          formData: formDataToSend,
        }).unwrap();
        toast('Partner updated successfully!');
      } else {
        if (!logoFile) {
          toast.error('Please upload a logo');
          return;
        }
        await createPartner(formDataToSend).unwrap();
        toast('Partner created successfully!');
      }
      handleCloseModal();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to save partner');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this partner?')) {
      try {
        await deletePartner(id).unwrap();
        toast('Partner deleted successfully!');
      } catch (error) {
        console.error('Error:', error);
        toast.error('Failed to delete partner');
      }
    }
  };

  if (isLoading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Partners Management</h1>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 cursor-pointer text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Add Partner
        </button>
      </div>

      {/* Partners Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {partners.map((partner) => (
          <div
            key={partner._id}
            className="bg-white border border-gray-300 rounded-lg p-4 shadow hover:shadow-lg transition"
          >
            <div className="aspect-video bg-gray-100 rounded-lg mb-3 flex items-center justify-center overflow-hidden">
              <img
                src={partner.logo}
                alt={partner.name}
                className="max-w-full max-h-full object-contain"
              />
            </div>
            <h3 className="font-semibold text-lg mb-1">{partner.name}</h3>
            <p className="text-sm text-gray-600 mb-4">Order: {partner.order}</p>
            <div className="flex gap-2">
              <button
                onClick={() => handleOpenModal(partner)}
                className="flex-1 cursor-pointer bg-yellow-500 text-white px-3 py-2 rounded hover:bg-yellow-600 transition text-sm"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(partner._id)}
                disabled={isDeleting}
                className="flex-1 cursor-pointer bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600 transition text-sm disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {partners.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No partners yet. Click "Add Partner" to create one.
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">
              {editingPartner ? 'Edit Partner' : 'Add Partner'}
            </h2>
            <form onSubmit={handleSubmit}>
              {/* Logo Upload */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Partner Logo *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                {logoPreview && (
                  <div className="mt-3 aspect-video bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                    <img
                      src={logoPreview}
                      alt="Preview"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                )}
              </div>

              {/* Name */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Partner Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  required
                />
              </div>

              {/* Order */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Display Order</label>
                <input
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 cursor-pointer bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="flex-1 cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {isCreating || isUpdating ? 'Saving...' : editingPartner ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartnersAdmin;