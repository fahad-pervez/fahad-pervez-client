// src/pages/Admin/CMSManagement.tsx
import React, { useState } from 'react';
import {
  useGetTopbarQuery,
  useUpdateTopbarMutation,
  useGetAllHeroesQuery,
  useCreateHeroMutation,
  useUpdateHeroMutation,
  useDeleteHeroMutation,
  useGetFooterQuery,
  useUpdateFooterMutation
} from '@/Redux/Features/cms/cmsApi';
import { toast } from 'react-hot-toast';
import { Upload, X, Image as ImageIcon, Plus, Edit2, Trash2, Loader2 } from 'lucide-react';

const CMSManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'topbar' | 'hero' | 'footer'>('topbar');

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">CMS Management</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-gray-300">
        <button
          onClick={() => setActiveTab('topbar')}
          className={`px-6 py-3 font-medium transition-colors cursor-pointer ${
            activeTab === 'topbar'
              ? 'border-b-2 border-blue-500 text-blue-500'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Topbar
        </button>
        <button
          onClick={() => setActiveTab('hero')}
          className={`px-6 py-3 font-medium transition-colors cursor-pointer ${
            activeTab === 'hero'
              ? 'border-b-2 border-blue-500 text-blue-500'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Hero Section
        </button>
        <button
          onClick={() => setActiveTab('footer')}
          className={`px-6 py-3 font-medium transition-colors cursor-pointer ${
            activeTab === 'footer'
              ? 'border-b-2 border-blue-500 text-blue-500'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Footer
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg shadow-md p-6">
        {activeTab === 'topbar' && <TopbarManager />}
        {activeTab === 'hero' && <HeroManager />}
        {activeTab === 'footer' && <FooterManager />}
      </div>
    </div>
  );
};

// Loading Spinner Component
const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-12">
    <Loader2 className="h-12 w-12 animate-spin text-blue-500 mb-4" />
    <p className="text-gray-600">{message}</p>
  </div>
);

// Topbar Manager Component
const TopbarManager: React.FC = () => {
  const { data, isLoading } = useGetTopbarQuery();
  const [updateTopbar, { isLoading: isUpdating }] = useUpdateTopbarMutation();

  const [formData, setFormData] = useState({
    backgroundColor: '#000000',
    textColor: '#FFFFFF',
    content: '',
  });

  React.useEffect(() => {
    if (data?.data) {
      setFormData({
        backgroundColor: data.data.backgroundColor || '#000000',
        textColor: data.data.textColor || '#FFFFFF',
        content: data.data.content || '',
      });
    }
  }, [data]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.backgroundColor || !formData.textColor || !formData.content.trim()) {
      toast.error('All fields are required!');
      return;
    }

    try {
      await updateTopbar(formData).unwrap();
      toast.success('Topbar updated successfully!');
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to update topbar');
      console.error(error);
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading topbar settings..." />;

  const isFormValid = formData.backgroundColor && formData.textColor && formData.content.trim();

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">Background Color *</label>
        <div className="flex items-center gap-4">
          <input
            type="color"
            value={formData.backgroundColor}
            onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
            className="h-12 w-24 rounded border border-gray-300 cursor-pointer"
            required
          />
          <input
            type="text"
            value={formData.backgroundColor}
            onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
            className="flex-1 px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="#000000"
            pattern="^#[0-9A-Fa-f]{6}$"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Text Color *</label>
        <div className="flex items-center gap-4">
          <input
            type="color"
            value={formData.textColor}
            onChange={(e) => setFormData({ ...formData, textColor: e.target.value })}
            className="h-12 w-24 rounded border border-gray-300 cursor-pointer"
            required
          />
          <input
            type="text"
            value={formData.textColor}
            onChange={(e) => setFormData({ ...formData, textColor: e.target.value })}
            className="flex-1 px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="#FFFFFF"
            pattern="^#[0-9A-Fa-f]{6}$"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Content *</label>
        <input
          type="text"
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter topbar content"
          required
        />
      </div>

      {/* Preview */}
      <div className="mt-6">
        <label className="block text-sm font-medium mb-2">Preview</label>
        <div
          className="w-full py-3 text-center rounded border border-gray-200"
          style={{
            backgroundColor: formData.backgroundColor,
            color: formData.textColor,
          }}
        >
          {formData.content || 'Preview text'}
        </div>
      </div>

      <button
        type="submit"
        disabled={isUpdating || !isFormValid}
        className="w-full bg-blue-500 text-white py-3 rounded font-medium hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed cursor-pointer transition-colors flex items-center justify-center gap-2"
      >
        {isUpdating && <Loader2 className="h-5 w-5 animate-spin" />}
        {isUpdating ? 'Updating...' : 'Update Topbar'}
      </button>
    </form>
  );
};

// Hero Manager Component
const HeroManager: React.FC = () => {
  const { data, isLoading } = useGetAllHeroesQuery();
  const [createHero, { isLoading: isCreating }] = useCreateHeroMutation();
  const [updateHero, { isLoading: isUpdating }] = useUpdateHeroMutation();
  const [deleteHero, { isLoading: isDeleting }] = useDeleteHeroMutation();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingHero, setEditingHero] = useState<any>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    buttonText: '',
    buttonLink: '',
    overlayOpacity: 0.6,
    order: 0,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      buttonText: '',
      buttonLink: '',
      overlayOpacity: 0.6,
      order: 0,
    });
    setImageFile(null);
    setImagePreview('');
    setEditingHero(null);
    setIsFormOpen(false);
  };

  const handleEdit = (hero: any) => {
    setEditingHero(hero);
    setFormData({
      title: hero.title || '',
      description: hero.description || '',
      buttonText: hero.buttonText || '',
      buttonLink: hero.buttonLink || '',
      overlayOpacity: hero.overlayOpacity || 0.6,
      order: hero.order || 0,
    });
    setImagePreview(hero.image || '');
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this hero section?')) {
      try {
        await deleteHero(id).unwrap();
        toast.success('Hero section deleted successfully!');
      } catch (error: any) {
        toast.error(error?.data?.message || 'Failed to delete hero section');
      }
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image size should be less than 10MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(editingHero?.image || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingHero && !imageFile) {
      toast.error('Please upload an image!');
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('buttonText', formData.buttonText);
      formDataToSend.append('buttonLink', formData.buttonLink);
      formDataToSend.append('overlayOpacity', formData.overlayOpacity.toString());
      formDataToSend.append('order', formData.order.toString());

      if (imageFile) {
        formDataToSend.append('image', imageFile);
      }

      if (editingHero) {
        await updateHero({ id: editingHero._id, data: formDataToSend }).unwrap();
        toast.success('Hero section updated successfully!');
      } else {
        await createHero(formDataToSend).unwrap();
        toast.success('Hero section created successfully!');
      }

      resetForm();
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to save hero section');
      console.error(error);
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading hero sections..." />;

  const heroes = data?.data || [];

  return (
    <div className="space-y-6">
      {/* Hero List */}
      {!isFormOpen && (
        <>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Hero Sections ({heroes.length})</h2>
            <button
              onClick={() => setIsFormOpen(true)}
              className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors cursor-pointer"
            >
              <Plus size={20} />
              Add New Hero
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {heroes.map((hero: any) => (
              <div key={hero._id} className="border border-gray-300 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="relative">
                  <img
                    src={hero.image}
                    alt={hero.title || 'Hero image'}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-2 right-2 bg-blue-500 text-white px-2 py-1 rounded text-xs font-medium">
                    Order: {hero.order}
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{hero.title || 'Untitled'}</h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {hero.description || 'No description'}
                  </p>
                  {hero.buttonText && (
                    <p className="text-xs text-gray-500 mb-3">
                      Button: {hero.buttonText} → {hero.buttonLink || '/'}
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(hero)}
                      className="flex-1 flex items-center justify-center gap-2 bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600 transition-colors cursor-pointer"
                    >
                      <Edit2 size={16} />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(hero._id)}
                      disabled={isDeleting}
                      className="flex-1 flex items-center justify-center gap-2 bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600 transition-colors cursor-pointer disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {heroes.length === 0 && (
            <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
              <ImageIcon className="mx-auto h-16 w-16 mb-4 text-gray-400" />
              <p className="text-lg font-medium mb-2">No hero sections found</p>
              <p className="text-sm">Create your first hero section to get started!</p>
            </div>
          )}
        </>
      )}

      {/* Hero Form */}
      {isFormOpen && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">
              {editingHero ? 'Edit Hero Section' : 'Create New Hero Section'}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="text-gray-600 hover:text-gray-800 cursor-pointer p-2 hover:bg-gray-100 rounded-full transition-colors"
              title="Close"
            >
              <X size={24} />
            </button>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium mb-2">Hero Image *</label>

            {imagePreview ? (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Hero preview"
                  className="w-full h-64 object-cover rounded border border-gray-300"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors shadow-lg"
                  title="Remove image"
                >
                  <X size={20} />
                </button>
                {imageFile && (
                  <div className="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white px-3 py-1 rounded text-xs">
                    New image selected
                  </div>
                )}
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-sm text-gray-600">No image uploaded</p>
              </div>
            )}

            <label className="mt-4 flex items-center justify-center w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded cursor-pointer hover:bg-gray-200 transition-colors">
              <Upload className="mr-2" size={20} />
              <span>{imageFile ? 'Change Image' : imagePreview ? 'Replace Image' : 'Upload Image'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
            <p className="mt-2 text-xs text-gray-500">
              Recommended: 1920x600px, Max size: 10MB, Formats: JPG, PNG, WebP
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter hero title (optional)"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={4}
              placeholder="Enter hero description (optional)"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Button Text</label>
              <input
                type="text"
                value={formData.buttonText}
                onChange={(e) => setFormData({ ...formData, buttonText: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Start Shopping Now"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Button Link</label>
              <input
                type="text"
                value={formData.buttonLink}
                onChange={(e) => setFormData({ ...formData, buttonLink: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., /shop"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Overlay Opacity: {formData.overlayOpacity.toFixed(1)}
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={formData.overlayOpacity}
              onChange={(e) =>
                setFormData({ ...formData, overlayOpacity: parseFloat(e.target.value) })
              }
              className="w-full cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Transparent (0.0)</span>
              <span>Opaque (1.0)</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Display Order</label>
            <input
              type="number"
              value={formData.order}
              onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
            <p className="mt-1 text-xs text-gray-500">Lower numbers appear first in the carousel</p>
          </div>

          <div className="flex gap-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={resetForm}
              className="flex-1 bg-gray-300 text-gray-700 py-3 rounded font-medium hover:bg-gray-400 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating || isUpdating}
              className="flex-1 bg-blue-500 text-white py-3 rounded font-medium hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed cursor-pointer transition-colors flex items-center justify-center gap-2"
            >
              {(isCreating || isUpdating) && <Loader2 className="h-5 w-5 animate-spin" />}
              {(isCreating || isUpdating) ? 'Saving...' : editingHero ? 'Update Hero' : 'Create Hero'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

// Footer Manager Component
const footerTextFieldKeys = [
  'description',
  'address',
  'email',
  'phone',
  'copyright',
  'privacyPolicy',
  'cookiePolicy',
  'shippingPolicy',
  'refundPolicy',
  'buyerProtection',
  'sellerProtection',
  'userAgreement',
  'limitationOfLiability',
  'disputeResolution',
] as const;

type FooterTextFieldKey = (typeof footerTextFieldKeys)[number];
type FooterFormData = Record<FooterTextFieldKey, string>;

type TermsPolicyKey =
  | 'userAgreement'
  | 'limitationOfLiability'
  | 'disputeResolution';

interface TermsPolicyConfig {
  key: TermsPolicyKey;
  title: string;
  placeholder: string;
  hint: string;
}

const termsPolicyConfigs: TermsPolicyConfig[] = [
  {
    key: 'userAgreement',
    title: 'User Agreement',
    placeholder: 'Enter your user agreement...',
    hint: 'Set the full user agreement content shown on the public page.',
  },
  {
    key: 'limitationOfLiability',
    title: 'Limitation of Liability',
    placeholder: 'Enter your limitation of liability...',
    hint: 'Set the liability limits and disclaimer content shown on the public page.',
  },
  {
    key: 'disputeResolution',
    title: 'Dispute Resolution',
    placeholder: 'Enter your dispute resolution process...',
    hint: 'Set the dispute handling and resolution process shown on the public page.',
  },
];

const appendChangedFooterField = (
  payload: FormData,
  key: FooterTextFieldKey,
  value: string,
  originalValue?: string | null
) => {
  const trimmedValue = value.trim();

  if (!trimmedValue || trimmedValue === (originalValue || '').trim()) {
    return;
  }

  payload.append(key, trimmedValue);
};

const TermsConditionsManager: React.FC = () => {
  const {
    data: footerData,
    isLoading,
    refetch,
  } = useGetFooterQuery();
  const [updateFooter, { isLoading: isSaving }] = useUpdateFooterMutation();
  const [formData, setFormData] = useState<Record<TermsPolicyKey, string>>({
    userAgreement: '',
    limitationOfLiability: '',
    disputeResolution: '',
  });

  React.useEffect(() => {
    if (!footerData?.data) return;

    setFormData({
      userAgreement: footerData.data.userAgreement || '',
      limitationOfLiability: footerData.data.limitationOfLiability || '',
      disputeResolution: footerData.data.disputeResolution || '',
    });
  }, [
    footerData,
  ]);

  const hasAnyFieldChange = termsPolicyConfigs.some((policy) =>
    formData[policy.key].trim() &&
    formData[policy.key].trim() !== (footerData?.data?.[policy.key] || '').trim()
  );

  const handleChange =
    (key: TermsPolicyKey) =>
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setFormData((prev) => ({
        ...prev,
        [key]: e.target.value,
      }));
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!hasAnyFieldChange) {
      toast.error('Update at least one terms & conditions field!');
      return;
    }

    try {
      const currentFooter = footerData?.data;
      const formDataToSend = new FormData();

      termsPolicyConfigs.forEach((policy) => {
        appendChangedFooterField(
          formDataToSend,
          policy.key,
          formData[policy.key],
          currentFooter?.[policy.key]
        );
      });

      await updateFooter(formDataToSend).unwrap();
      await refetch();

      toast.success('Terms & Conditions updated successfully!');
    } catch (error) {
      toast.error(
        (error as { data?: { message?: string } })?.data?.message ||
          'Failed to update terms & conditions'
      );
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="border-t border-gray-300 pt-8">
        <LoadingSpinner message="Loading terms & conditions settings..." />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 border-t border-gray-300 pt-8">
      <div>
        <h3 className="text-lg font-semibold mb-2">Terms & Conditions</h3>
        <p className="text-sm text-gray-500">
          These fields control the public User Agreement, Limitation of Liability,
          and Dispute Resolution pages linked from the footer.
        </p>
      </div>

      {termsPolicyConfigs.map((policy) => (
        <div key={policy.key}>
          <label className="block text-sm font-medium mb-2">
            {policy.title} *
          </label>
          <textarea
            value={formData[policy.key]}
            onChange={handleChange(policy.key)}
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={8}
            placeholder={policy.placeholder}
          />
          <p className="mt-1 text-xs text-gray-500">{policy.hint}</p>
        </div>
      ))}

      <button
        type="submit"
        disabled={isSaving || !hasAnyFieldChange}
        className="w-full bg-blue-500 text-white py-3 rounded font-medium hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed cursor-pointer transition-colors flex items-center justify-center gap-2"
      >
        {isSaving && <Loader2 className="h-5 w-5 animate-spin" />}
        {isSaving ? 'Updating...' : 'Update Terms & Conditions'}
      </button>
    </form>
  );
};

const FooterManager: React.FC = () => {
  const { data, isLoading } = useGetFooterQuery();
  const [updateFooter, { isLoading: isUpdating }] = useUpdateFooterMutation();

  const [formData, setFormData] = useState<FooterFormData>({
    description: '',
    address: '',
    email: '',
    phone: '',
    copyright: '',
    privacyPolicy: '',
    cookiePolicy: '',
    shippingPolicy: '',
    refundPolicy: '',
    buyerProtection: '',
    sellerProtection: '',
    userAgreement: '',
    limitationOfLiability: '',
    disputeResolution: '',
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');

  React.useEffect(() => {
    if (data?.data) {
      setFormData({
        description: data.data.description || '',
        address: data.data.address || '',
        email: data.data.email || '',
        phone: data.data.phone || '',
        copyright: data.data.copyright || '',
        privacyPolicy: data.data.privacyPolicy || '',
        cookiePolicy: data.data.cookiePolicy || '',
        shippingPolicy: data.data.shippingPolicy || '',
        refundPolicy: data.data.refundPolicy || '',
        buyerProtection: data.data.buyerProtection || '',
        sellerProtection: data.data.sellerProtection || '',
        userAgreement: data.data.userAgreement || '',
        limitationOfLiability: data.data.limitationOfLiability || '',
        disputeResolution: data.data.disputeResolution || '',
      });
      setLogoPreview(data.data.logo || '');
    }
  }, [data]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Logo size should be less than 5MB');
        return;
      }
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setLogoPreview(data?.data?.logo || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!hasAnyFooterChange) {
      toast.error('Update at least one footer field!');
      return;
    }

    try {
      const currentFooter = data?.data;
      const formDataToSend = new FormData();

      footerTextFieldKeys.forEach((key) => {
        appendChangedFooterField(
          formDataToSend,
          key,
          formData[key],
          currentFooter?.[key]
        );
      });

      if (logoFile) {
        formDataToSend.append('logo', logoFile);
      }

      await updateFooter(formDataToSend).unwrap();
      toast.success('Footer updated successfully!');
      setLogoFile(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to update footer');
      console.error(error);
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading footer settings..." />;

  const hasAnyFooterChange =
    footerTextFieldKeys.some((key) =>
      formData[key].trim() &&
      formData[key].trim() !== (data?.data?.[key] || '').trim()
    ) || Boolean(logoFile);

  return (
    <div className="space-y-10">
      <form onSubmit={handleSubmit} className="space-y-6">
      {/* Logo Upload */}
      <div>
        <label className="block text-sm font-medium mb-2">Logo</label>

        {logoPreview ? (
          <div className="relative inline-block">
            <img
              src={logoPreview}
              alt="Logo preview"
              className="h-20 object-contain border border-gray-300 rounded p-2 bg-white"
            />
            <button
              type="button"
              onClick={handleRemoveLogo}
              className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors shadow-md"
              title="Remove logo"
            >
              <X size={16} />
            </button>
            {logoFile && (
              <div className="absolute -bottom-6 left-0 text-xs text-green-600">
                New logo selected
              </div>
            )}
          </div>
        ) : (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center w-48 hover:border-blue-400 transition-colors">
            <ImageIcon className="mx-auto h-8 w-8 text-gray-400" />
            <p className="mt-2 text-xs text-gray-600">No logo uploaded</p>
          </div>
        )}

        <label className="mt-4 inline-flex items-center px-4 py-2 bg-gray-100 border border-gray-300 rounded cursor-pointer hover:bg-gray-200 transition-colors">
          <Upload className="mr-2" size={18} />
          <span>{logoFile ? 'Change Logo' : logoPreview ? 'Replace Logo' : 'Upload Logo'}</span>
          <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
        </label>
        <p className="mt-2 text-xs text-gray-500">Recommended: 150x50px, Max size: 5MB</p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Description</label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          rows={3}
          placeholder="Enter footer description"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Address</label>
          <input
            type="text"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter address"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter email address"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Phone</label>
          <input
            type="text"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter phone number"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Copyright Text</label>
          <input
            type="text"
            value={formData.copyright}
            onChange={(e) => setFormData({ ...formData, copyright: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., © 2024 MDItems. All rights reserved."
          />
        </div>
      </div>

      {/* Policy Fields */}
      <div className="border-t border-gray-300 pt-6 mt-6">
        <h3 className="text-lg font-semibold mb-4">Policies</h3>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Privacy Policy</label>
            <textarea
              value={formData.privacyPolicy}
              onChange={(e) => setFormData({ ...formData, privacyPolicy: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={6}
              placeholder="Enter your privacy policy..."
            />
            <p className="mt-1 text-xs text-gray-500">
              Describe how you collect, use, and protect user data
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Cookie Policy</label>
            <textarea
              value={formData.cookiePolicy}
              onChange={(e) => setFormData({ ...formData, cookiePolicy: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={6}
              placeholder="Enter your cookie policy..."
            />
            <p className="mt-1 text-xs text-gray-500">
              Explain your use of cookies and tracking technologies
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Shipping Policy</label>
            <textarea
              value={formData.shippingPolicy}
              onChange={(e) => setFormData({ ...formData, shippingPolicy: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={6}
              placeholder="Enter your shipping policy..."
            />
            <p className="mt-1 text-xs text-gray-500">
              Detail shipping methods, costs, and delivery timeframes
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Refund Policy</label>
            <textarea
              value={formData.refundPolicy}
              onChange={(e) => setFormData({ ...formData, refundPolicy: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={6}
              placeholder="Enter your refund policy..."
            />
            <p className="mt-1 text-xs text-gray-500">
              Outline your return and refund process and conditions
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Buyer Protection</label>
            <textarea
              value={formData.buyerProtection}
              onChange={(e) => setFormData({ ...formData, buyerProtection: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={6}
              placeholder="Enter your buyer protection policy..."
            />
            <p className="mt-1 text-xs text-gray-500">
              Describe protections and guarantees for buyers
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Seller Protection</label>
            <textarea
              value={formData.sellerProtection}
              onChange={(e) => setFormData({ ...formData, sellerProtection: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={6}
              placeholder="Enter your seller protection policy..."
            />
            <p className="mt-1 text-xs text-gray-500">
              Describe protections and guarantees for sellers
            </p>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isUpdating || !hasAnyFooterChange}
        className="w-full bg-blue-500 text-white py-3 rounded font-medium hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed cursor-pointer transition-colors flex items-center justify-center gap-2"
      >
        {isUpdating && <Loader2 className="h-5 w-5 animate-spin" />}
        {isUpdating ? 'Updating...' : 'Update Footer'}
      </button>
      </form>

      <TermsConditionsManager />
    </div>
  );
};

export default CMSManagement;
