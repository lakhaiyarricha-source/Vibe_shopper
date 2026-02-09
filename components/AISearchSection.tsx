
import React from 'react';
import { AIResponse } from '../types';

interface AISearchSectionProps {
  insights: AIResponse | null;
  loading: boolean;
}

const AISearchSection: React.FC<AISearchSectionProps> = ({ insights, loading }) => {
  if (!insights && !loading) return null;

  return (
    <div className="bg-white border-2 border-yellow-400 rounded-lg p-6 mb-8 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <i className="fa-solid fa-sparkles text-yellow-500 text-xl"></i>
        <h2 className="text-lg font-bold">Amz-Clone AI Shopping Insight</h2>
      </div>

      {loading ? (
        <div className="flex items-center gap-3 animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
      ) : (
        <>
          <p className="text-gray-800 leading-relaxed mb-4 whitespace-pre-wrap">{insights?.text}</p>
          {insights?.sources && insights.sources.length > 0 && (
            <div className="mt-4 border-t pt-4">
              <span className="text-xs font-bold text-gray-500 uppercase">Sources found:</span>
              <div className="flex flex-wrap gap-3 mt-2">
                {insights.sources.map((source, idx) => (
                  <a 
                    key={idx} 
                    href={source.web.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline flex items-center gap-1 bg-blue-50 px-2 py-1 rounded"
                  >
                    <i className="fa-solid fa-link text-[10px]"></i>
                    {source.web.title || "Reference"}
                  </a>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AISearchSection;
