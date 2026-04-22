// src/pages/policies/SellerProtectionPage.tsx
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, TrendingUp, DollarSign, FileCheck, Users, ArrowLeft, Calendar, Award } from 'lucide-react';
import { useGetPolicyByTypeQuery } from '@/Redux/Features/policy/policyApi';
import DOMPurify from 'dompurify';

const SellerProtectionPage: React.FC = () => {
  const { data, isLoading } = useGetPolicyByTypeQuery('Seller Protection Policy');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-cyan-50 via-white to-teal-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-cyan-600"></div>
      </div>
    );
  }

  const policy = data?.data;
  const sanitizedContent = policy ? DOMPurify.sanitize(policy.content) : '';

  return (
    <div className="min-h-screen bg-linear-to-br from-cyan-50 via-white to-teal-50">
      {/* Hero Section */}
      <div className="relative bg-linear-to-r from-cyan-600 via-teal-600 to-cyan-700 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'linear-linear(30deg, rgba(255,255,255,0.1) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.1) 87.5%, rgba(255,255,255,0.1)), linear-gradient(150deg, rgba(255,255,255,0.1) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.1) 87.5%, rgba(255,255,255,0.1))',
            backgroundSize: '80px 140px'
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
              <ShieldCheck className="w-16 h-16" />
            </div>
            <div className="flex-1">
              <div className="inline-flex items-center bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-4">
                <Award className="w-4 h-4 mr-2" />
                <span className="text-sm font-semibold">Trusted Seller Program</span>
              </div>
              <h1 className="text-6xl font-bold mb-3">Seller Protection</h1>
              <p className="text-xl text-cyan-100 mb-4 max-w-2xl">
                Sell with confidence. We protect your business from fraudulent claims and chargebacks.
              </p>
              <div className="flex items-center text-cyan-100">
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
            <path d="M0,32L48,42.7C96,53,192,75,288,80C384,85,480,75,576,64C672,53,768,43,864,48C960,53,1056,75,1152,80C1248,85,1344,75,1392,69.3L1440,64L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z" fill="white"/>
          </svg>
        </div>
      </div>

      {/* Benefits Banner */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">Why Sell on MDItems?</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-cyan-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-8 h-8 text-cyan-600" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Protected Payments</h3>
              <p className="text-sm text-gray-600">Secure payment processing with fraud protection</p>
            </div>
            <div className="text-center">
              <div className="bg-teal-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-teal-600" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Grow Your Business</h3>
              <p className="text-sm text-gray-600">Access to millions of potential customers</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Fast Payouts</h3>
              <p className="text-sm text-gray-600">Quick and reliable payment processing</p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Seller Support</h3>
              <p className="text-sm text-gray-600">Dedicated team to help you succeed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Protection Coverage */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">What's Covered</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-8 border-t-4 border-cyan-500">
              <FileCheck className="w-12 h-12 text-cyan-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">Fraudulent Claims</h3>
              <p className="text-gray-600 mb-4">
                Protection against buyers who falsely claim items weren't received when tracking shows delivery.
              </p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start">
                  <span className="text-cyan-600 mr-2">✓</span>
                  <span>Valid tracking information required</span>
                </li>
                <li className="flex items-start">
                  <span className="text-cyan-600 mr-2">✓</span>
                  <span>Proof of delivery protection</span>
                </li>
                <li className="flex items-start">
                  <span className="text-cyan-600 mr-2">✓</span>
                  <span>Insurance coverage available</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8 border-t-4 border-teal-500">
              <DollarSign className="w-12 h-12 text-teal-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">Chargeback Protection</h3>
              <p className="text-gray-600 mb-4">
                We defend sellers against unwarranted chargebacks and payment disputes.
              </p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start">
                  <span className="text-teal-600 mr-2">✓</span>
                  <span>Expert dispute management</span>
                </li>
                <li className="flex items-start">
                  <span className="text-teal-600 mr-2">✓</span>
                  <span>Evidence submission support</span>
                </li>
                <li className="flex items-start">
                  <span className="text-teal-600 mr-2">✓</span>
                  <span>Legal backing when needed</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8 border-t-4 border-blue-500">
              <ShieldCheck className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">Unauthorized Returns</h3>
              <p className="text-gray-600 mb-4">
                Protection when buyers return different or damaged items than what was sold.
              </p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">✓</span>
                  <span>Return verification process</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">✓</span>
                  <span>Item condition documentation</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">✓</span>
                  <span>Fair dispute resolution</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8 border-t-4 border-purple-500">
              <Users className="w-12 h-12 text-purple-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">Account Security</h3>
              <p className="text-gray-600 mb-4">
                Your seller account is protected from unauthorized access and fraudulent activity.
              </p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start">
                  <span className="text-purple-600 mr-2">✓</span>
                  <span>Two-factor authentication</span>
                </li>
                <li className="flex items-start">
                  <span className="text-purple-600 mr-2">✓</span>
                  <span>Activity monitoring alerts</span>
                </li>
                <li className="flex items-start">
                  <span className="text-purple-600 mr-2">✓</span>
                  <span>Secure payment processing</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Eligibility Requirements */}
        <div className="bg-linear-to-r from-cyan-50 to-teal-50 rounded-2xl p-8 mb-12 border border-cyan-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Eligibility Requirements</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg p-6 shadow-md">
              <h3 className="font-bold text-gray-900 mb-3 text-lg">To Qualify for Protection:</h3>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start">
                  <span className="text-cyan-600 font-bold mr-2">1.</span>
                  <span>Ship within stated handling time</span>
                </li>
                <li className="flex items-start">
                  <span className="text-cyan-600 font-bold mr-2">2.</span>
                  <span>Upload valid tracking information</span>
                </li>
                <li className="flex items-start">
                  <span className="text-cyan-600 font-bold mr-2">3.</span>
                  <span>Respond to buyer inquiries within 24 hours</span>
                </li>
                <li className="flex items-start">
                  <span className="text-cyan-600 font-bold mr-2">4.</span>
                  <span>Maintain accurate item descriptions</span>
                </li>
                <li className="flex items-start">
                  <span className="text-cyan-600 font-bold mr-2">5.</span>
                  <span>Follow platform policies and guidelines</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md">
              <h3 className="font-bold text-gray-900 mb-3 text-lg">Documentation Needed:</h3>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start">
                  <span className="text-teal-600 font-bold mr-2">•</span>
                  <span>Proof of shipment and delivery</span>
                </li>
                <li className="flex items-start">
                  <span className="text-teal-600 font-bold mr-2">•</span>
                  <span>Item photos before shipping</span>
                </li>
                <li className="flex items-start">
                  <span className="text-teal-600 font-bold mr-2">•</span>
                  <span>Communication records with buyer</span>
                </li>
                <li className="flex items-start">
                  <span className="text-teal-600 font-bold mr-2">•</span>
                  <span>Packaging materials documentation</span>
                </li>
                <li className="flex items-start">
                  <span className="text-teal-600 font-bold mr-2">•</span>
                  <span>Return item condition evidence</span>
                </li>
              </ul>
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
                className="prose prose-lg prose-cyan max-w-none
                  prose-headings:font-bold prose-headings:text-gray-900
                  prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-6 prose-h2:pb-3 prose-h2:border-b-2 prose-h2:border-cyan-200
                  prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4 prose-h3:text-cyan-900
                  prose-h4:text-xl prose-h4:mt-6 prose-h4:mb-3
                  prose-p:text-gray-700 prose-p:leading-relaxed prose-p:mb-4
                  prose-ul:my-6 prose-ul:space-y-2
                  prose-li:text-gray-700
                  prose-strong:text-gray-900
                  prose-a:text-cyan-600 hover:prose-a:text-cyan-700
                  prose-blockquote:border-l-4 prose-blockquote:border-cyan-500 prose-blockquote:bg-cyan-50 prose-blockquote:py-2 prose-blockquote:px-6"
                dangerouslySetInnerHTML={{ __html: sanitizedContent }}
              />
            ) : (
              <div className="text-center py-12">
                <ShieldCheck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Seller Protection Policy content is being updated.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contact Section */}
      <div className="bg-linear-to-br from-cyan-50 via-white to-teal-50 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-linear-to-r from-cyan-600 to-teal-600 rounded-2xl p-10 text-white shadow-2xl">
            <div className="flex items-start">
              <ShieldCheck className="w-12 h-12 mr-6 shrink-0" />
              <div className="flex-1">
                <h3 className="text-3xl font-bold mb-3">Seller Support Team</h3>
                <p className="text-cyan-100 mb-6 text-lg leading-relaxed">
                  Have questions about seller protection or need help with a dispute? Our dedicated seller 
                  support team is here to help you succeed and protect your business.
                </p>
                <div className="flex flex-wrap gap-4">
                  <a
                    href="mailto:sellers@mditems.com"
                    className="inline-flex items-center bg-white text-cyan-600 px-8 py-4 rounded-lg font-bold hover:bg-cyan-50 transition-colors shadow-lg"
                  >
                    <ShieldCheck className="w-5 h-5 mr-2" />
                    Contact Seller Support
                  </a>
                  <Link
                    to="/seller/dashboard"
                    className="inline-flex items-center bg-cyan-700 text-white px-8 py-4 rounded-lg font-bold hover:bg-cyan-800 transition-colors border-2 border-white/30"
                  >
                    Go to Seller Dashboard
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

export default SellerProtectionPage;