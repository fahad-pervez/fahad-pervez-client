import { MessageCircle } from "lucide-react";

const HelpCard = () => {
  const handleSendMessage = () => {
    // You can implement your help/support logic here
    // For example, open a chat widget or redirect to support page
    window.open('mailto:support@mditems.com?subject=Need Help with Order', '_blank');
  };

  return (
    <div className="w-full bg-white rounded-lg shadow-sm p-6 border border-gray-100">
      {/* Icon */}
      <div className="flex justify-center mb-4">
        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center">
          <MessageCircle className="w-8 h-8 text-blue-600" />
        </div>
      </div>

      {/* Heading */}
      <h2 className="text-2xl font-semibold text-gray-900 mb-2 text-center">
        Need help?
      </h2>

      {/* Description */}
      <p className="text-gray-600 text-center mb-6">
        Our support team is here to assist you with any questions about your order.
      </p>

      {/* Button */}
      <button 
        onClick={handleSendMessage}
        className="w-full bg-[#007AFF] hover:bg-[#0066d6] text-white text-lg font-medium py-3 rounded-md transition duration-200 flex items-center justify-center gap-2"
      >
        <MessageCircle className="w-5 h-5" />
        Send message
      </button>
    </div>
  );
};

export default HelpCard;