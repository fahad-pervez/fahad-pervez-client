import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Calendar,
  Info,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { useGetFooterQuery } from '@/Redux/Features/cms/cmsApi';

const LimitationOfLiabilityPage: React.FC = () => {
  const { data, isLoading } = useGetFooterQuery();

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

  const footer = data?.data;
  const content = footer?.limitationOfLiability?.trim();

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="relative bg-gradient-to-r from-orange-700 via-amber-600 to-stone-700 text-white overflow-hidden">
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20px 20px, white 2px, transparent 0)',
              backgroundSize: '40px 40px',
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
              <ShieldAlert className="w-14 h-14" />
            </div>
            <div className="flex-1">
              <h1 className="text-5xl font-bold mb-3">Limitation of Liability</h1>
              <p className="text-xl text-orange-100 mb-4">
                The legal limits that apply to claims, losses, and service-related risks.
              </p>
              <div className="flex items-center text-orange-100">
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
            <path d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,58.7C960,64,1056,64,1152,58.7C1248,53,1344,43,1392,37.3L1440,32L1440,100L1392,100C1344,100,1248,100,1152,100C1056,100,960,100,864,100C768,100,672,100,576,100C480,100,384,100,288,100C192,100,96,100,48,100L0,100Z" fill="white"/>
          </svg>
        </div>
      </div>

      <div className="bg-red-50 border-y border-red-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-start">
            <Info className="w-6 h-6 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 mb-1">Read carefully</h3>
              <p className="text-red-800 text-sm">
                This page explains the limits on responsibility for interruptions, damages, losses, and issues connected to use of the platform.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-xl p-6 shadow-lg border-t-4 border-amber-500">
            <div className="bg-amber-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <Scale className="w-6 h-6 text-amber-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Risk Allocation</h3>
            <p className="text-sm text-gray-600">
              Defines which risks remain with users and where the platform places limits on legal responsibility.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border-t-4 border-red-500">
            <div className="bg-red-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <Ban className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Excluded Damages</h3>
            <p className="text-sm text-gray-600">
              Clarifies whether indirect, incidental, special, or consequential losses are excluded from recovery.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border-t-4 border-orange-500">
            <div className="bg-orange-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Service Issues</h3>
            <p className="text-sm text-gray-600">
              Covers downtime, system failures, delays, third-party issues, and other operational interruptions.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">What This Section Usually Covers</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-orange-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-orange-600">1</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Access</h3>
              <p className="text-sm text-gray-600">Limits on issues tied to site access, platform availability, or interruptions.</p>
            </div>

            <div className="text-center">
              <div className="bg-orange-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-orange-600">2</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Content</h3>
              <p className="text-sm text-gray-600">Limits related to listings, information, or third-party materials appearing on the platform.</p>
            </div>

            <div className="text-center">
              <div className="bg-orange-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-orange-600">3</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Transactions</h3>
              <p className="text-sm text-gray-600">Limits around delays, errors, losses, or disputes that may arise during use of services.</p>
            </div>

            <div className="text-center">
              <div className="bg-orange-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-orange-600">4</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Claims</h3>
              <p className="text-sm text-gray-600">Any caps, exclusions, or legal conditions that apply before a claim can succeed.</p>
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
                <ShieldAlert className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Limitation of Liability content is being updated.</p>
              </div>
            )}
          </div>
        </div>
      </div>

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
                    <span>Some laws may restrict how far liability exclusions can legally apply.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>This page should be read together with your user agreement and dispute resolution terms.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Users should seek professional advice before relying on liability terms in a legal matter.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 bg-gradient-to-r from-orange-700 to-amber-600 rounded-2xl p-8 text-white">
            <div className="flex items-start">
              <Scale className="w-10 h-10 mr-4 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-3">Need Clarification?</h3>
                <p className="text-orange-100 mb-4 leading-relaxed">
                  If you need help understanding how liability limits apply to your use of the platform, reach out before continuing.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href="mailto:support@mditems.com"
                    className="inline-block bg-white text-orange-700 px-6 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors"
                  >
                    Contact Support
                  </a>
                  <Link
                    to="/customer-support"
                    className="inline-block bg-orange-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-900 transition-colors"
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

export default LimitationOfLiabilityPage;
