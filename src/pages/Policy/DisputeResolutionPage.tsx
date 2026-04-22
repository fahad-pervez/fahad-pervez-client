import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  Gavel,
  Handshake,
  Info,
  MessageSquareText,
  Scale,
} from 'lucide-react';
import { useGetFooterQuery } from '@/Redux/Features/cms/cmsApi';

const DisputeResolutionPage: React.FC = () => {
  const { data, isLoading } = useGetFooterQuery();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-emerald-600"></div>
      </div>
    );
  }

  const footer = data?.data;
  const content = footer?.disputeResolution?.trim();

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-cyan-50">
      <div className="relative bg-gradient-to-r from-emerald-700 via-teal-600 to-cyan-700 text-white overflow-hidden">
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
              <Gavel className="w-14 h-14" />
            </div>
            <div className="flex-1">
              <h1 className="text-5xl font-bold mb-3">Dispute Resolution</h1>
              <p className="text-xl text-emerald-100 mb-4">
                The process used to report, review, and resolve complaints or disagreements.
              </p>
              <div className="flex items-center text-emerald-100">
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
            <path d="M0,64L48,58.7C96,53,192,43,288,48C384,53,480,75,576,74.7C672,75,768,53,864,48C960,43,1056,53,1152,58.7C1248,64,1344,64,1392,64L1440,64L1440,100L1392,100C1344,100,1248,100,1152,100C1056,100,960,100,864,100C768,100,672,100,576,100C480,100,384,100,288,100C192,100,96,100,48,100L0,100Z" fill="white"/>
          </svg>
        </div>
      </div>

      <div className="bg-blue-50 border-y border-blue-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-start">
            <Info className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 mb-1">Start with direct communication</h3>
              <p className="text-blue-800 text-sm">
                Most disputes should begin with a clear complaint, supporting evidence, and a fair chance for the other side to respond.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-xl p-6 shadow-lg border-t-4 border-emerald-500">
            <div className="bg-emerald-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <MessageSquareText className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Report the Issue</h3>
            <p className="text-sm text-gray-600">
              Submit the complaint with the relevant order, event, or platform details and explain the issue clearly.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border-t-4 border-cyan-500">
            <div className="bg-cyan-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <Handshake className="w-6 h-6 text-cyan-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Review & Response</h3>
            <p className="text-sm text-gray-600">
              The parties review the facts, provide evidence, and attempt to reach resolution through the stated process.
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg border-t-4 border-teal-500">
            <div className="bg-teal-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
              <Scale className="w-6 h-6 text-teal-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-2">Final Outcome</h3>
            <p className="text-sm text-gray-600">
              If needed, the matter escalates to the final internal or formal resolution path defined in the policy.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Resolution Flow</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-emerald-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-emerald-600">1</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Submit</h3>
              <p className="text-sm text-gray-600">Raise the complaint with the required details and supporting material.</p>
            </div>

            <div className="text-center">
              <div className="bg-emerald-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-emerald-600">2</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Review</h3>
              <p className="text-sm text-gray-600">The issue is reviewed and the relevant parties may be asked for additional information.</p>
            </div>

            <div className="text-center">
              <div className="bg-emerald-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-emerald-600">3</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Decide</h3>
              <p className="text-sm text-gray-600">A decision or proposed resolution is issued based on the policy and submitted facts.</p>
            </div>

            <div className="text-center">
              <div className="bg-emerald-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl font-bold text-emerald-600">4</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Close</h3>
              <p className="text-sm text-gray-600">The dispute closes once the outcome is accepted, completed, or formally escalated.</p>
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
                <Gavel className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Dispute Resolution content is being updated.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-emerald-50 via-white to-cyan-50 py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-8">
            <div className="flex items-start">
              <CheckCircle className="w-8 h-8 text-emerald-600 mr-4 flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold text-emerald-900 mb-3">Important Notes</h3>
                <ul className="space-y-2 text-emerald-800">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Provide complete details, dates, and evidence when raising a dispute.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Try to resolve issues in good faith before moving to formal escalation steps.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>If a dispute carries legal risk, professional legal advice is recommended.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 bg-gradient-to-r from-emerald-700 to-cyan-700 rounded-2xl p-8 text-white">
            <div className="flex items-start">
              <Gavel className="w-10 h-10 mr-4 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-3">Need Help With a Complaint?</h3>
                <p className="text-emerald-100 mb-4 leading-relaxed">
                  If you need guidance before submitting or escalating a complaint, the support team can help you understand the process.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href="mailto:support@mditems.com"
                    className="inline-block bg-white text-emerald-700 px-6 py-3 rounded-lg font-semibold hover:bg-emerald-50 transition-colors"
                  >
                    Contact Support
                  </a>
                  <Link
                    to="/customer-support"
                    className="inline-block bg-emerald-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-900 transition-colors"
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

export default DisputeResolutionPage;
