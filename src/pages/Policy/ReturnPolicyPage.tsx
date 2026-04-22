// src/pages/policies/ReturnPolicyPage.tsx
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Package, Clock, CheckCircle, XCircle, ArrowLeft, Calendar, AlertTriangle } from 'lucide-react';
import { useGetPolicyByTypeQuery } from '@/Redux/Features/policy/policyApi';
import DOMPurify from 'dompurify';

const ReturnPolicyPage: React.FC = () => {
  const { data, isLoading } = useGetPolicyByTypeQuery('Delivery Return Policy');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-orange-600"></div>
      </div>
    );
  }

  const policy = data?.data;
  const sanitizedContent = policy ? DOMPurify.sanitize(policy.content) : '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-orange-600 to-amber-600 text-white overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: 'radial-gradient(circle at 20px 20px, white 2px, transparent 0)',
            backgroundSize: '40px 40px'
          }}></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <Link
            to="/policies"
            className="inline-flex items-center text-white/80 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to All Policies
          </Link>
          
          <div className="flex items-start">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-5 mr-6 border border-white/20">
              <RotateCcw className="w-14 h-14" />
            </div>
            <div className="flex-1">
              <h1 className="text-5xl font-bold mb-3">Delivery & Return Policy</h1>
              <p className="text-xl text-orange-100 mb-4">
                Hassle-free returns within 30 days
              </p>
              <div className="flex items-center text-orange-100">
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
          <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,58.7C960,64,1056,64,1152,58.7C1248,53,1344,43,1392,37.3L1440,32L1440,100L1392,100C1344,100,1248,100,1152,100C1056,100,960,100,864,100C768,100,672,100,576,100C480,100,384,100,288,100C192,100,96,100,48,100L0,100Z" fill="white"/>
          </svg>
        </div>
      </div>

      {/* Return Window Banner */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-y border-green-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-600 mr-3" />
            <div className="text-center">
              <p className="text-green-900 font-semibold text-lg">30-Day Return Window</p>
              <p className="text-green-700 text-sm">Free returns on eligible items</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Quick Guide Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-xl p-6 shadow-lg border-t-4 border-green-500">
            <div className="bg-green-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Returnable Items</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Unopened products in original packaging</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Items with tags still attached</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✓</span>
                <span>Products in resalable condition</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border-t-4 border-orange-500">
            <div className="bg-orange-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Return Timeline</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li className="flex items-start">
                <span className="mr-2">1.</span>
                <span>Initiate return within 30 days</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">2.</span>
                <span>Ship back within 7 days</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">3.</span>
                <span>Refund processed in 5-7 days</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border-t-4 border-red-500">
            <div className="bg-red-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Non-Returnable</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li className="flex items-start">
                <span className="mr-2">✗</span>
                <span>Personalized or custom items</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✗</span>
                <span>Perishable goods</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">✗</span>
                <span>Digital downloads</span>
              </li>
            </ul>
          </div>
        </div>

        {/* How to Return */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">How to Return an Item</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-orange-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-orange-600">1</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Start Return</h3>
              <p className="text-sm text-gray-600">
                Go to your order history and select "Return Item"
              </p>
            </div>

            <div className="text-center">
              <div className="bg-orange-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-orange-600">2</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Choose Reason</h3>
              <p className="text-sm text-gray-600">
                Select why you're returning the item
              </p>
            </div>

            <div className="text-center">
              <div className="bg-orange-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-orange-600">3</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Print Label</h3>
              <p className="text-sm text-gray-600">
                Print the prepaid return shipping label
              </p>
            </div>

            <div className="text-center">
              <div className="bg-orange-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-orange-600">4</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Ship It Back</h3>
              <p className="text-sm text-gray-600">
                Package securely and drop off at carrier location
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Policy Content Section */}
      <div className="bg-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 md:p-12">
            {policy ? (
              <div 
                className="prose prose-lg prose-orange max-w-none
                  prose-headings:font-bold prose-headings:text-gray-900
                  prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-6 prose-h2:pb-3 prose-h2:border-b-2 prose-h2:border-orange-200
                  prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4 prose-h3:text-orange-900
                  prose-h4:text-xl prose-h4:mt-6 prose-h4:mb-3
                  prose-p:text-gray-700 prose-p:leading-relaxed prose-p:mb-4
                  prose-ul:my-6 prose-ul:space-y-2
                  prose-li:text-gray-700
                  prose-strong:text-gray-900
                  prose-a:text-orange-600 hover:prose-a:text-orange-700
                  prose-blockquote:border-l-4 prose-blockquote:border-orange-500 prose-blockquote:bg-orange-50 prose-blockquote:py-2 prose-blockquote:px-6"
                dangerouslySetInnerHTML={{ __html: sanitizedContent }}
              />
            ) : (
              <div className="text-center py-12">
                <RotateCcw className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Return Policy content is being updated.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Important Notice */}
      <div className="bg-gradient-to-br from-orange-50 via-white to-amber-50 py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-8">
            <div className="flex items-start">
              <AlertTriangle className="w-8 h-8 text-amber-600 mr-4 flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold text-amber-900 mb-3">Important Notes</h3>
                <ul className="space-y-2 text-amber-800">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Return shipping is free for defective or incorrect items</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Original shipping costs are non-refundable for buyer's remorse returns</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Refunds are issued to the original payment method</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Exchanges are subject to product availability</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Contact Section */}
          <div className="mt-8 bg-gradient-to-r from-orange-600 to-amber-600 rounded-2xl p-8 text-white">
            <div className="flex items-start">
              <Package className="w-10 h-10 mr-4 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-3">Need Help with a Return?</h3>
                <p className="text-orange-100 mb-4 leading-relaxed">
                  Our customer service team is here to assist you with returns, exchanges, or any questions you may have.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href="mailto:returns@mditems.com"
                    className="inline-block bg-white text-orange-600 px-6 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors"
                  >
                    Contact Returns Team
                  </a>
                  <Link
                    to="/my-orders"
                    className="inline-block bg-orange-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-800 transition-colors"
                  >
                    View My Orders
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

export default ReturnPolicyPage;