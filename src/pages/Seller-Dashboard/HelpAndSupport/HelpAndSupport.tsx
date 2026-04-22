import { useState, useMemo } from 'react';
import { useCreateSupportMessageMutation, useGetAllSupportMessagesQuery, MessageStatus } from '@/Redux/Features/support/supportApi';
import { useAppSelector } from '@/hooks/useRedux';

const VendorHelpPage = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'submit' | 'myMessages'>('submit');
  const [filterStatus, setFilterStatus] = useState<MessageStatus | 'all'>('all');

  // Get current vendor info from Redux store
  const currentUser = useAppSelector((state) => state.auth.user);
  const vendorEmail = (currentUser as any)?.email || '';
  const vendorName = (currentUser as any)?.name || '';

  // Form state - pre-fill with vendor info
  const [formData, setFormData] = useState({
    name: vendorName,
    email: vendorEmail,
    subject: '',
    message: ''
  });

  // RTK Query hooks
  const [createSupportMessage, { isLoading: isSubmitting }] = useCreateSupportMessageMutation();
  const { data: messagesData, isLoading: isLoadingMessages } = useGetAllSupportMessagesQuery(
    filterStatus !== 'all' ? { status: filterStatus } : undefined
  );

  // Filter messages to only show vendor's own messages
  const myMessages = useMemo(() => {
    const allMessages = messagesData?.data || [];
    return allMessages.filter((msg: any) => msg.email === vendorEmail);
  }, [messagesData, vendorEmail]);

  // Calculate vendor-specific stats
  const myStats = useMemo(() => {
    const total = myMessages.length;
    const pending = myMessages.filter((msg: any) => msg.status === MessageStatus.PENDING).length;
    const resolved = myMessages.filter((msg: any) => msg.status === MessageStatus.RESOLVED).length;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCount = myMessages.filter((msg: any) => {
      const msgDate = new Date(msg.createdAt);
      msgDate.setHours(0, 0, 0, 0);
      return msgDate.getTime() === today.getTime();
    }).length;

    return { total, pending, resolved, todayCount };
  }, [myMessages]);

  // FAQ items
  const faqItems = [
    { 
      question: "How do I submit a support request?", 
      answer: "Use the 'Submit Request' tab to fill out the support form with your inquiry. Our team will respond within 24 hours via email." 
    },
    { 
      question: "What information should I include in my message?", 
      answer: "Please provide detailed information about your issue including order numbers, error messages, and steps you've already tried. This helps us resolve your issue faster." 
    },
    { 
      question: "How can I track my support tickets?", 
      answer: "Navigate to the 'My Messages' tab to view all your submitted support requests and their current status (Pending/Resolved)." 
    },
    { 
      question: "What are your support hours?", 
      answer: "Our email support team responds within 24 hours. Live chat is available Monday-Friday, 9am-6pm. Phone support is available during the same hours at +123 456 789." 
    },
    { 
      question: "How long does it take to get a response?", 
      answer: "Most support requests receive a response within 24 hours. Urgent issues are prioritized and may receive faster responses." 
    }
  ];

  const supportOptions = [
    {
      title: "Email Support",
      icon: (
        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      description: "Get a response within 24 hours for detailed requests",
      action: "Send Email"
    },
    {
      title: "Phone Support",
      icon: (
        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
      ),
      description: "Available 9am - 6pm (Mon to Fri) +123 456 789",
      action: "Call Now"
    },
  ];

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      alert('Please fill in all required fields');
      return;
    }
    
    try {
      await createSupportMessage(formData).unwrap();
      alert('Support request submitted successfully! We will respond within 24 hours.');
      setFormData({ 
        name: vendorName, 
        email: vendorEmail, 
        subject: '', 
        message: '' 
      });
      setActiveTab('myMessages');
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to submit support request. Please try again.');
    }
  };

  const ChevronIcon = ({ isOpen }: { isOpen: boolean }) => (
    <svg 
      className={`w-5 h-5 text-gray-500 transform transition-transform duration-300 ${isOpen ? 'rotate-180 text-blue-600' : 'rotate-0'}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
    </svg>
  );

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Help & Support</h1>
          <p className="text-gray-600">Get assistance with your vendor account and operations</p>
        </div>

        {/* Stats Cards - Vendor's own stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">My Messages</p>
                <p className="text-2xl font-bold text-gray-900">{myStats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 4v-4z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{myStats.pending}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Resolved</p>
                <p className="text-2xl font-bold text-green-600">{myStats.resolved}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Today</p>
                <p className="text-2xl font-bold text-purple-600">{myStats.todayCount}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('submit')}
                className={`px-6 py-4 text-sm font-medium transition-colors ${
                  activeTab === 'submit'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Submit Request
              </button>
              <button
                onClick={() => setActiveTab('myMessages')}
                className={`px-6 py-4 text-sm font-medium transition-colors ${
                  activeTab === 'myMessages'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                My Messages ({myMessages.length})
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'submit' ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                      placeholder="Enter your name"
                      readOnly
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                      placeholder="your.email@example.com"
                      readOnly
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject *
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Brief description of your issue"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message *
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={6}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Please provide detailed information about your issue..."
                  />
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="w-full cursor-pointer md:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors duration-200"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Support Request'}
                </button>
              </div>
            ) : (
              <div>
                {/* Filter */}
                <div className="mb-6 flex items-center gap-4">
                  <label className="text-sm font-medium text-gray-700">Filter by status:</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as MessageStatus | 'all')}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Messages</option>
                    <option value={MessageStatus.PENDING}>Pending</option>
                    <option value={MessageStatus.RESOLVED}>Resolved</option>
                  </select>
                </div>

                {/* Messages List */}
                {isLoadingMessages ? (
                  <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p className="mt-2 text-gray-600">Loading messages...</p>
                  </div>
                ) : myMessages.length === 0 ? (
                  <div className="text-center py-12">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                    <p className="mt-2 text-gray-600">No support messages found</p>
                    <p className="text-sm text-gray-500 mt-1">Submit your first support request to get help</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myMessages.map((msg: any) => (
                      <div key={msg._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">{msg.subject}</h3>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span>{formatDate(msg.createdAt)}</span>
                            </div>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            msg.status === MessageStatus.RESOLVED
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {msg.status}
                          </span>
                        </div>

                        <div className="mb-4">
                          <p className="text-sm font-medium text-gray-700 mb-2">Your Message:</p>
                          <p className="text-gray-600">{msg.message}</p>
                        </div>

                        {msg.adminReply && (
                          <div className="mt-4 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-600">
                            <p className="text-sm font-medium text-blue-900 mb-2">Admin Response:</p>
                            <p className="text-gray-700">{msg.adminReply}</p>
                            {msg.repliedAt && (
                              <p className="text-xs text-gray-500 mt-2">
                                Replied on {formatDate(msg.repliedAt)}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
          
          <div className="border border-gray-200 rounded-lg divide-y divide-gray-200">
            {faqItems.map((item, index) => (
              <div key={index}>
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full flex justify-between items-center p-4 text-left hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                >
                  <span className="text-base font-medium text-gray-800">{item.question}</span>
                  <ChevronIcon isOpen={openIndex === index} />
                </button>
                
                {openIndex === index && (
                  <div className="p-4 pt-0 text-gray-600 bg-gray-50/50">
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Support Options */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Other Ways to Get Help</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {supportOptions.map((option, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-6 text-center hover:shadow-md transition-shadow">
                <div className="flex justify-center mb-4">
                  <div className="p-4 bg-blue-100 rounded-full">
                    {option.icon}
                  </div>
                </div>

                <h3 className="text-lg font-bold text-gray-900 mb-2">{option.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{option.description}</p>

                <button className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors duration-200 cursor-pointer">
                  {option.action}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorHelpPage;