import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Ban,
  Calendar,
  Info,
  ScrollText,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useGetFooterQuery } from '@/Redux/Features/cms/cmsApi';

const UserAgreementPage: React.FC = () => {
  const { data, isLoading } = useGetFooterQuery();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-slate-700"></div>
      </div>
    );
  }

  const footer = data?.data;
  const content = footer?.userAgreement?.trim();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <div className="relative bg-gradient-to-r from-slate-700 via-blue-700 to-slate-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20px 20px, white 2px, transparent 0)',
              backgroundSize: '42px 42px',
            }}
          ></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <Link
            to="/"
            className="inline-flex items-center text-white/80 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>

          <div className="flex items-start">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-5 mr-6 border border-white/20">
              <ScrollText className="w-14 h-14" />
            </div>
            <div className="flex-1">
              <h1 className="text-5xl font-bold mb-3">User Agreement</h1>
              <p className="text-xl text-blue-100 mb-4">
                The core terms that apply when users access and use your platform.
              </p>
              <div className="flex items-center text-blue-100">
                <Calendar className="w-5 h-5 mr-2" />
                <span>
                  Last Updated:{' '}
                  {footer?.updatedAt
                    ? new Date(footer.updatedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,64L48,58.7C96,53,192,43,288,42.7C384,43,480,53,576,58.7C672,64,768,64,864,58.7C960,53,1056,43,1152,42.7C1248,43,1344,53,1392,58.7L1440,64L1440,100L1392,100C1344,100,1248,100,1152,100C1056,100,960,100,864,100C768,100,672,100,576,100C480,100,384,100,288,100C192,100,96,100,48,100L0,100Z" fill="white"/>
          </svg>
        </div>
      </div>

      <div className="bg-blue-50 border-y border-blue-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-start">
            <Info className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 mb-1">Why this page matters</h3>
              <p className="text-blue-800 text-sm">
                This agreement sets the rules for account use, acceptable conduct, and the responsibilities users accept when using the platform.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-xl p-6 shadow-lg border-t-4 border-blue-500">
            <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <UserCheck className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Account Rules</h3>
            <p className="text-sm text-gray-600">
              Covers registration standards, account ownership, and the requirement to keep profile information accurate.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border-t-4 border-green-500">
            <div className="bg-green-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Acceptable Use</h3>
            <p className="text-sm text-gray-600">
              Defines what users can and cannot do while accessing products, services, orders, and other platform features.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border-t-4 border-red-500">
            <div className="bg-red-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <Ban className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Restrictions</h3>
            <p className="text-sm text-gray-600">
              Explains actions that may result in warnings, restrictions, suspension, or account removal.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Agreement Highlights</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-slate-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-slate-700">1</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Create</h3>
              <p className="text-sm text-gray-600">Register with accurate account details and maintain secure access credentials.</p>
            </div>

            <div className="text-center">
              <div className="bg-slate-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-slate-700">2</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Use</h3>
              <p className="text-sm text-gray-600">Use the platform lawfully and in line with the rules published by the business.</p>
            </div>

            <div className="text-center">
              <div className="bg-slate-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-slate-700">3</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Respect</h3>
              <p className="text-sm text-gray-600">Respect other users, listings, services, and communication standards while on the platform.</p>
            </div>

            <div className="text-center">
              <div className="bg-slate-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-slate-700">4</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Comply</h3>
              <p className="text-sm text-gray-600">Continue using the platform only if you agree with the active user agreement and updates.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 md:p-12">
            {content ? (
              <div className="whitespace-pre-line text-lg leading-8 text-gray-700">
                {content}
              </div>
            ) : (
              <div className="text-center py-12">
                <ScrollText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">User Agreement content is being updated.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-slate-50 via-white to-blue-50 py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-8">
            <div className="flex items-start">
              <Info className="w-8 h-8 text-blue-600 mr-4 flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold text-blue-900 mb-3">Important Notes</h3>
                <ul className="space-y-2 text-blue-800">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Using the platform means the current user agreement applies to your activity and account.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Agreement updates may change eligibility, account responsibilities, or acceptable use rules.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>If you do not agree with the active agreement, you should stop using the platform.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 bg-gradient-to-r from-slate-700 to-blue-700 rounded-2xl p-8 text-white">
            <div className="flex items-start">
              <ScrollText className="w-10 h-10 mr-4 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-3">Questions About the Agreement?</h3>
                <p className="text-blue-100 mb-4 leading-relaxed">
                  If you need help understanding how the agreement applies to your use of the platform, contact the support team.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href="mailto:support@mditems.com"
                    className="inline-block bg-white text-slate-700 px-6 py-3 rounded-lg font-semibold hover:bg-slate-50 transition-colors"
                  >
                    Contact Support
                  </a>
                  <Link
                    to="/customer-support"
                    className="inline-block bg-blue-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-900 transition-colors"
                  >
                    Visit Support Center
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

export default UserAgreementPage;
