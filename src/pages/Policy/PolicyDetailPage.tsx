// src/pages/policies/PolicyDetailPage.tsx
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGetPolicyBySlugQuery } from '@/Redux/Features/policy/policyApi';
import { Calendar, ArrowLeft, Loader2, FileText } from 'lucide-react';
import DOMPurify from 'dompurify';

const PolicyDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data, isLoading, error } = useGetPolicyBySlugQuery(slug || '');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error || !data?.data) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
            <FileText className="mx-auto w-12 h-12 text-red-400 mb-4" />
            <h2 className="text-xl font-semibold text-red-900 mb-2">Policy Not Found</h2>
            <p className="text-red-700 mb-6">
              The policy you're looking for doesn't exist or has been removed.
            </p>
            <Link
              to="/policies"
              className="inline-flex items-center text-red-700 hover:text-red-900 font-medium"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Policies
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const policy = data.data;
  const sanitizedContent = DOMPurify.sanitize(policy.content);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link
            to="/policies"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Policies
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{policy.title}</h1>
          <div className="flex items-center text-sm text-gray-600 mt-3">
            <Calendar className="w-4 h-4 mr-2" />
            <span>Last updated: {new Date(policy.updatedAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          {/* Meta Info */}
          {policy.metaDescription && (
            <div className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
              <p className="text-gray-700">{policy.metaDescription}</p>
            </div>
          )}

          {/* Policy Content */}
          <div
            className="prose prose-gray max-w-none"
            dangerouslySetInnerHTML={{ __html: sanitizedContent }}
          />

          {/* Keywords */}
          {policy.metaKeywords && policy.metaKeywords.length > 0 && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Related Topics</h3>
              <div className="flex flex-wrap gap-2">
                {policy.metaKeywords.map((keyword, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Version Info */}
          {policy.versions && policy.versions.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                Version {policy.versions.length} • 
                Last modified by {policy.lastUpdatedBy || 'Admin'}
              </p>
            </div>
          )}
        </div>

        {/* Print Button */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Print Policy
          </button>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white; }
        }
      `}</style>
    </div>
  );
};

export default PolicyDetailPage;