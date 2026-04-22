// src/pages/policies/BuyerProtectionPage.tsx
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Lock, CreditCard, Users, CheckCircle, ArrowLeft, Calendar, Award } from 'lucide-react';
import { useGetPolicyByTypeQuery } from '@/Redux/Features/policy/policyApi';
import DOMPurify from 'dompurify';

const BuyerProtectionPage: React.FC = () => {
  const { data, isLoading } = useGetPolicyByTypeQuery('Buyer Protection Policy');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600"></div>
      </div>
    );
  }

  const policy = data?.data;
  const sanitizedContent = policy ? DOMPurify.sanitize(policy.content) : '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 text-white overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: 'url("data:image/svg+xml,%3Csvg width="80" height="80" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="white" fill-opacity="1"%3E%3Cpath d="M50 50c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10c0 5.523-4.477 10-10 10s-10-4.477-10-10 4.477-10 10-10zM10 10c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10c0 5.523-4.477 10-10 10S0 25.523 0 20s4.477-10 10-10zm10 8c4.418 0 8-3.582 8-8s-3.582-8-8-8-8 3.582-8 8 3.582 8 8 8zm40 40c4.418 0 8-3.582 8-8s-3.582-8-8-8-8 3.582-8 8 3.582 8 8 8z" /%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
          }}></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <Link
            to="/policies"
            className="inline-flex items-center text-white/80 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to All Policies
          </Link>
          
          <div className="flex items-start">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-5 mr-6 border border-white/20 shadow-2xl">
              <Shield className="w-16 h-16" />
            </div>
            <div className="flex-1">
              <div className="inline-flex items-center bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-4">
                <Award className="w-4 h-4 mr-2" />
                <span className="text-sm font-semibold">100% Buyer Protection</span>
              </div>
              <h1 className="text-6xl font-bold mb-3">Buyer Protection</h1>
              <p className="text-xl text-indigo-100 mb-4 max-w-2xl">
                Shop with confidence. Every purchase is protected by our comprehensive buyer protection program.
              </p>
              <div className="flex items-center text-indigo-100">
                <Calendar className="w-5 h-5 mr-2" />
                <span>Last Updated: {policy ? new Date(policy.updatedAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }) : 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,96L48,90.7C96,85,192,75,288,74.7C384,75,480,85,576,90.7C672,96,768,96,864,85.3C960,75,1056,53,1152,48C1248,43,1344,53,1392,58.7L1440,64L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z" fill="white"/>
          </svg>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid md:grid-cols-4 gap-6 text-center">
            <div className="flex flex-col items-center">
              <div className="bg-indigo-100 rounded-full w-16 h-16 flex items-center justify-center mb-3">
                <Shield className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="font-bold text-gray-900">Secure Payments</h3>
              <p className="text-sm text-gray-600 mt-1">SSL encrypted transactions</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mb-3">
                <CreditCard className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="font-bold text-gray-900">Money-Back Guarantee</h3>
              <p className="text-sm text-gray-600 mt-1">Full refund if not satisfied</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mb-3">
                <Lock className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="font-bold text-gray-900">Data Protection</h3>
              <p className="text-sm text-gray-600 mt-1">Your info is safe with us</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mb-3">
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="font-bold text-gray-900">24/7 Support</h3>
              <p className="text-sm text-gray-600 mt-1">Always here to help</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* What's Covered Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">What's Covered by Buyer Protection</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-indigo-500 hover:shadow-xl transition-shadow">
              <CheckCircle className="w-10 h-10 text-indigo-600 mb-4" />
              <h3 className="font-bold text-gray-900 mb-2">Items Not Received</h3>
              <p className="text-gray-600 text-sm">
                Full refund if your order doesn't arrive within the estimated delivery time.
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition-shadow">
              <CheckCircle className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="font-bold text-gray-900 mb-2">Not as Described</h3>
              <p className="text-gray-600 text-sm">
                Protection if the item you receive significantly differs from the listing description.
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500 hover:shadow-xl transition-shadow">
              <CheckCircle className="w-10 h-10 text-purple-600 mb-4" />
              <h3 className="font-bold text-gray-900 mb-2">Damaged Items</h3>
              <p className="text-gray-600 text-sm">
                Coverage for items that arrive damaged or defective during shipping.
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition-shadow">
              <CheckCircle className="w-10 h-10 text-green-600 mb-4" />
              <h3 className="font-bold text-gray-900 mb-2">Unauthorized Charges</h3>
              <p className="text-gray-600 text-sm">
                Protection against fraudulent or unauthorized transactions on your account.
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500 hover:shadow-xl transition-shadow">
              <CheckCircle className="w-10 h-10 text-orange-600 mb-4" />
              <h3 className="font-bold text-gray-900 mb-2">Counterfeit Products</h3>
              <p className="text-gray-600 text-sm">
                Full refund and assistance if you receive counterfeit or fake products.
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500 hover:shadow-xl transition-shadow">
              <CheckCircle className="w-10 h-10 text-red-600 mb-4" />
              <h3 className="font-bold text-gray-900 mb-2">Seller Issues</h3>
              <p className="text-gray-600 text-sm">
                Support and mediation if the seller fails to meet their obligations.
              </p>
            </div>
          </div>
        </div>

        {/* How to File a Claim */}
        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-2xl p-8 mb-12 border border-indigo-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">How to File a Protection Claim</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg p-6 shadow-md">
              <div className="bg-indigo-600 text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl mb-4">
                1
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Report the Issue</h3>
              <p className="text-gray-600 text-sm">
                Go to your order details and click "Report a Problem" within 30 days of purchase.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md">
              <div className="bg-indigo-600 text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl mb-4">
                2
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Provide Details</h3>
              <p className="text-gray-600 text-sm">
                Submit evidence like photos, tracking info, or communication with the seller.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md">
              <div className="bg-indigo-600 text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl mb-4">
                3
              </div>
              <h3 className="font-bold text-gray-900 mb-2">We'll Investigate</h3>
              <p className="text-gray-600 text-sm">
                Our team reviews your claim and typically responds within 48 hours.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Policy Content */}
      <div className="bg-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 md:p-12">
            {policy ? (
              <div 
                className="prose prose-lg prose-indigo max-w-none
                  prose-headings:font-bold prose-headings:text-gray-900
                  prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-6 prose-h2:pb-3 prose-h2:border-b-2 prose-h2:border-indigo-200
                  prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4 prose-h3:text-indigo-900
                  prose-h4:text-xl prose-h4:mt-6 prose-h4:mb-3
                  prose-p:text-gray-700 prose-p:leading-relaxed prose-p:mb-4
                  prose-ul:my-6 prose-ul:space-y-2
                  prose-li:text-gray-700
                  prose-strong:text-gray-900
                  prose-a:text-indigo-600 hover:prose-a:text-indigo-700
                  prose-blockquote:border-l-4 prose-blockquote:border-indigo-500 prose-blockquote:bg-indigo-50 prose-blockquote:py-2 prose-blockquote:px-6"
                dangerouslySetInnerHTML={{ __html: sanitizedContent }}
              />
            ) : (
              <div className="text-center py-12">
                <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Buyer Protection Policy content is being updated.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contact Section */}
      <div className="bg-gradient-to-br from-indigo-50 via-white to-blue-50 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl p-10 text-white shadow-2xl">
            <div className="flex items-start">
              <Shield className="w-12 h-12 mr-6 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-3xl font-bold mb-3">Need Help with a Protection Claim?</h3>
                <p className="text-indigo-100 mb-6 text-lg leading-relaxed">
                  Our dedicated buyer protection team is ready to assist you. We're committed to ensuring 
                  your shopping experience is safe and worry-free.
                </p>
                <div className="flex flex-wrap gap-4">
                  <a
                    href="mailto:protection@mditems.com"
                    className="inline-flex items-center bg-white text-indigo-600 px-8 py-4 rounded-lg font-bold hover:bg-indigo-50 transition-colors shadow-lg"
                  >
                    <Shield className="w-5 h-5 mr-2" />
                    Contact Protection Team
                  </a>
                  <Link
                    to="/help/file-claim"
                    className="inline-flex items-center bg-indigo-700 text-white px-8 py-4 rounded-lg font-bold hover:bg-indigo-800 transition-colors border-2 border-white/30"
                  >
                    File a Claim
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyerProtectionPage;