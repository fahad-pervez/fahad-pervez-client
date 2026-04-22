// src/pages/policies/CookiePolicyPage.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, Settings, Eye, CheckCircle, ArrowLeft, Calendar, Info } from 'lucide-react';
import { useGetPolicyByTypeQuery } from '@/Redux/Features/policy/policyApi';
import DOMPurify from 'dompurify';

const CookiePolicyPage: React.FC = () => {
  const { data, isLoading } = useGetPolicyByTypeQuery('Cookie Policy');
  const [cookiePreferences, setCookiePreferences] = useState({
    essential: true,
    functional: true,
    analytics: true,
    advertising: true,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-amber-600"></div>
      </div>
    );
  }

  const policy = data?.data;
  const sanitizedContent = policy ? DOMPurify.sanitize(policy.content) : '';

  const handleSavePreferences = () => {
    localStorage.setItem('cookiePreferences', JSON.stringify(cookiePreferences));
    alert('Cookie preferences saved!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-700 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="white" fill-opacity="1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3Ccircle cx="10" cy="10" r="2"/%3E%3Ccircle cx="50" cy="10" r="2"/%3E%3Ccircle cx="10" cy="50" r="2"/%3E%3Ccircle cx="50" cy="50" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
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
              <Cookie className="w-14 h-14" />
            </div>
            <div className="flex-1">
              <h1 className="text-5xl font-bold mb-3">Cookie Policy</h1>
              <p className="text-xl text-amber-100 mb-4">
                Learn how we use cookies to enhance your experience
              </p>
              <div className="flex items-center text-amber-100">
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
            <path d="M0,64L48,58.7C96,53,192,43,288,48C384,53,480,75,576,74.7C672,75,768,53,864,48C960,43,1056,53,1152,58.7C1248,64,1344,64,1392,64L1440,64L1440,100L1392,100C1344,100,1248,100,1152,100C1056,100,960,100,864,100C768,100,672,100,576,100C480,100,384,100,288,100C192,100,96,100,48,100L0,100Z" fill="white"/>
          </svg>
        </div>
      </div>

      {/* Cookie Notice Banner */}
      <div className="bg-blue-50 border-y border-blue-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-start">
            <Info className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 mb-1">What are cookies?</h3>
              <p className="text-blue-800 text-sm">
                Cookies are small text files stored on your device when you visit websites. They help us remember your 
                preferences and improve your browsing experience.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Cookie Types */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Types of Cookies We Use</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <CheckCircle className="w-8 h-8 text-green-600 mr-3" />
                  <h3 className="text-xl font-bold text-gray-900">Essential Cookies</h3>
                </div>
                <span className="bg-green-100 text-green-800 text-xs font-semibold px-3 py-1 rounded-full">
                  Required
                </span>
              </div>
              <p className="text-gray-600 mb-4">
                These cookies are necessary for the website to function properly. They enable basic features like page 
                navigation and access to secure areas.
              </p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">•</span>
                  <span>Authentication and login</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">•</span>
                  <span>Shopping cart functionality</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">•</span>
                  <span>Security features</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <Settings className="w-8 h-8 text-blue-600 mr-3" />
                  <h3 className="text-xl font-bold text-gray-900">Functional Cookies</h3>
                </div>
                <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full">
                  Optional
                </span>
              </div>
              <p className="text-gray-600 mb-4">
                These cookies allow the website to remember choices you make and provide enhanced, personalized features.
              </p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>Language preferences</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>Region selection</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>Display customization</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <Eye className="w-8 h-8 text-purple-600 mr-3" />
                  <h3 className="text-xl font-bold text-gray-900">Analytics Cookies</h3>
                </div>
                <span className="bg-purple-100 text-purple-800 text-xs font-semibold px-3 py-1 rounded-full">
                  Optional
                </span>
              </div>
              <p className="text-gray-600 mb-4">
                These cookies help us understand how visitors interact with our website by collecting anonymous information.
              </p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start">
                  <span className="text-purple-600 mr-2">•</span>
                  <span>Page views and traffic sources</span>
                </li>
                <li className="flex items-start">
                  <span className="text-purple-600 mr-2">•</span>
                  <span>User behavior patterns</span>
                </li>
                <li className="flex items-start">
                  <span className="text-purple-600 mr-2">•</span>
                  <span>Performance metrics</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <Cookie className="w-8 h-8 text-orange-600 mr-3" />
                  <h3 className="text-xl font-bold text-gray-900">Advertising Cookies</h3>
                </div>
                <span className="bg-orange-100 text-orange-800 text-xs font-semibold px-3 py-1 rounded-full">
                  Optional
                </span>
              </div>
              <p className="text-gray-600 mb-4">
                These cookies are used to deliver relevant advertisements and marketing campaigns tailored to your interests.
              </p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start">
                  <span className="text-orange-600 mr-2">•</span>
                  <span>Targeted advertising</span>
                </li>
                <li className="flex items-start">
                  <span className="text-orange-600 mr-2">•</span>
                  <span>Marketing effectiveness</span>
                </li>
                <li className="flex items-start">
                  <span className="text-orange-600 mr-2">•</span>
                  <span>Frequency capping</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Cookie Preferences */}
        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-2xl p-8 mb-12 border border-amber-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Settings className="w-7 h-7 mr-3 text-amber-600" />
            Manage Your Cookie Preferences
          </h2>
          <p className="text-gray-700 mb-6">
            You can control which cookies you want to accept. Note that disabling certain cookies may affect your 
            experience on our website.
          </p>
          
          <div className="space-y-4">
            <div className="bg-white rounded-lg p-4 flex items-center justify-between">
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-1">Essential Cookies</h3>
                <p className="text-sm text-gray-600">Required for basic site functionality</p>
              </div>
              <div className="flex items-center">
                <span className="text-green-600 font-semibold mr-3">Always Active</span>
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 flex items-center justify-between">
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-1">Functional Cookies</h3>
                <p className="text-sm text-gray-600">Enhance your experience with personalized features</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={cookiePreferences.functional}
                  onChange={(e) => setCookiePreferences({...cookiePreferences, functional: e.target.checked})}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="bg-white rounded-lg p-4 flex items-center justify-between">
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-1">Analytics Cookies</h3>
                <p className="text-sm text-gray-600">Help us improve our website</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={cookiePreferences.analytics}
                  onChange={(e) => setCookiePreferences({...cookiePreferences, analytics: e.target.checked})}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>

            <div className="bg-white rounded-lg p-4 flex items-center justify-between">
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-1">Advertising Cookies</h3>
                <p className="text-sm text-gray-600">See relevant ads based on your interests</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={cookiePreferences.advertising}
                  onChange={(e) => setCookiePreferences({...cookiePreferences, advertising: e.target.checked})}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
              </label>
            </div>
          </div>

          <div className="mt-6 flex gap-4">
            <button
              onClick={handleSavePreferences}
              className="bg-amber-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-700 transition-colors"
            >
              Save Preferences
            </button>
            <button
              onClick={() => setCookiePreferences({essential: true, functional: false, analytics: false, advertising: false})}
              className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Reject All (Except Essential)
            </button>
            <button
              onClick={() => setCookiePreferences({essential: true, functional: true, analytics: true, advertising: true})}
              className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Accept All
            </button>
          </div>
        </div>
      </div>

      {/* Policy Content */}
      <div className="bg-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 md:p-12">
            {policy ? (
              <div 
                className="prose prose-lg prose-amber max-w-none
                  prose-headings:font-bold prose-headings:text-gray-900
                  prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-6 prose-h2:pb-3 prose-h2:border-b-2 prose-h2:border-amber-200
                  prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4 prose-h3:text-amber-900
                  prose-h4:text-xl prose-h4:mt-6 prose-h4:mb-3
                  prose-p:text-gray-700 prose-p:leading-relaxed prose-p:mb-4
                  prose-ul:my-6 prose-ul:space-y-2
                  prose-li:text-gray-700
                  prose-strong:text-gray-900
                  prose-a:text-amber-600 hover:prose-a:text-amber-700
                  prose-blockquote:border-l-4 prose-blockquote:border-amber-500 prose-blockquote:bg-amber-50 prose-blockquote:py-2 prose-blockquote:px-6"
                dangerouslySetInnerHTML={{ __html: sanitizedContent }}
              />
            ) : (
              <div className="text-center py-12">
                <Cookie className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Cookie Policy content is being updated.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contact Section */}
      <div className="bg-gradient-to-br from-amber-50 via-white to-yellow-50 py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-amber-600 to-yellow-600 rounded-2xl p-8 text-white">
            <div className="flex items-start">
              <Cookie className="w-10 h-10 mr-4 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-3">Questions About Cookies?</h3>
                <p className="text-amber-100 mb-4 leading-relaxed">
                  If you have any questions about how we use cookies or want to learn more about your privacy options, 
                  feel free to reach out to our privacy team.
                </p>
                <a
                  href="mailto:privacy@mditems.com"
                  className="inline-block bg-white text-amber-600 px-6 py-3 rounded-lg font-semibold hover:bg-amber-50 transition-colors"
                >
                  Contact Privacy Team
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookiePolicyPage;