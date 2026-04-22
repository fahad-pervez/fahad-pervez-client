// src/pages/policies/PrivacyPolicyPage.tsx
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Lock, Eye, Database, UserCheck, ArrowLeft, Mail, Calendar } from 'lucide-react';
import { useGetPolicyByTypeQuery } from '@/Redux/Features/policy/policyApi';
import DOMPurify from 'dompurify';

const PrivacyPolicyPage: React.FC = () => {
  const { data, isLoading } = useGetPolicyByTypeQuery('Privacy Policy');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
      </div>
    );
  }

  const policy = data?.data;
  const sanitizedContent = policy ? DOMPurify.sanitize(policy.content) : '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="absolute inset-0" style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="white" fill-opacity="0.05"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
        }}></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-36">
          <Link
            to="/policies"
            className="inline-flex items-center text-white/90 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to All Policies
          </Link>
          
          <div className="flex items-center mb-6">
            <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-4 mr-4">
              <Shield className="w-12 h-12" />
            </div>
            <div>
              <h1 className="text-5xl font-bold mb-2">Privacy Policy</h1>
              <p className="text-xl text-blue-100">Your privacy is our priority</p>
            </div>
          </div>
          
          <div className="flex items-center text-blue-100 mt-8">
            <Calendar className="w-5 h-5 mr-2" />
            <span>Last Updated: {policy ? new Date(policy.updatedAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            }) : 'N/A'}</span>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white"/>
          </svg>
        </div>
      </div>

      {/* Quick Navigation */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-8 py-4 overflow-x-auto">
            <a href="#information-collection" className="flex items-center text-sm font-medium text-gray-700 hover:text-blue-600 whitespace-nowrap transition-colors">
              <Database className="w-4 h-4 mr-2" />
              Information Collection
            </a>
            <a href="#data-usage" className="flex items-center text-sm font-medium text-gray-700 hover:text-blue-600 whitespace-nowrap transition-colors">
              <Eye className="w-4 h-4 mr-2" />
              Data Usage
            </a>
            <a href="#data-protection" className="flex items-center text-sm font-medium text-gray-700 hover:text-blue-600 whitespace-nowrap transition-colors">
              <Lock className="w-4 h-4 mr-2" />
              Data Protection
            </a>
            <a href="#your-rights" className="flex items-center text-sm font-medium text-gray-700 hover:text-blue-600 whitespace-nowrap transition-colors">
              <UserCheck className="w-4 h-4 mr-2" />
              Your Rights
            </a>
            <a href="#contact" className="flex items-center text-sm font-medium text-gray-700 hover:text-blue-600 whitespace-nowrap transition-colors">
              <Mail className="w-4 h-4 mr-2" />
              Contact
            </a>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Introduction Card */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-8 mb-12 border border-blue-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Introduction</h2>
          <p className="text-gray-700 leading-relaxed">
            At MDItems, we are committed to protecting your privacy and ensuring the security of your personal information. 
            This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our 
            website and use our services.
          </p>
        </div>

        {/* Key Highlights */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Secure & Encrypted</h3>
            <p className="text-gray-600 text-sm">
              All your data is encrypted using industry-standard security protocols to ensure maximum protection.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="bg-purple-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <Lock className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">GDPR Compliant</h3>
            <p className="text-gray-600 text-sm">
              We comply with GDPR and other international privacy regulations to protect your rights.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="bg-green-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <UserCheck className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">You're in Control</h3>
            <p className="text-gray-600 text-sm">
              Access, update, or delete your personal information at any time through your account settings.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="bg-orange-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <Eye className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Transparent Practices</h3>
            <p className="text-gray-600 text-sm">
              We are transparent about what data we collect and how we use it to improve your experience.
            </p>
          </div>
        </div>

        {/* Policy Content */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 md:p-12">
          {policy ? (
            <div 
              className="prose prose-lg prose-blue max-w-none
                prose-headings:font-bold prose-headings:text-gray-900
                prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-6 prose-h2:pb-3 prose-h2:border-b-2 prose-h2:border-blue-200
                prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4
                prose-h4:text-xl prose-h4:mt-6 prose-h4:mb-3
                prose-p:text-gray-700 prose-p:leading-relaxed prose-p:mb-4
                prose-ul:my-6 prose-ul:space-y-2
                prose-li:text-gray-700 prose-li:leading-relaxed
                prose-strong:text-gray-900 prose-strong:font-semibold
                prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline
                prose-blockquote:border-l-4 prose-blockquote:border-blue-500 prose-blockquote:bg-blue-50 prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:rounded-r-lg"
              dangerouslySetInnerHTML={{ __html: sanitizedContent }}
            />
          ) : (
            <div className="text-center py-12">
              <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Privacy Policy content is being updated.</p>
            </div>
          )}
        </div>

        {/* Contact Section */}
        <div id="contact" className="mt-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
          <div className="flex items-start">
            <Mail className="w-8 h-8 mr-4 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-2xl font-bold mb-3">Questions About Privacy?</h3>
              <p className="text-blue-100 mb-4 leading-relaxed">
                If you have any questions about this Privacy Policy or our data practices, please don't hesitate to contact us.
              </p>
              <a
                href="mailto:privacy@mditems.com"
                className="inline-flex items-center bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
              >
                Contact Privacy Team
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;