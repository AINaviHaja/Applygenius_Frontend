import { useState } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline";
import { Tooltip } from "antd";
import {
  CheckCircleIcon,
  DocumentTextIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";

const AtsScorePanel = ({
  initialScore = 100,
  tailoredScore = 100,
  keywords = [],
}) => {
  const [showDetails, setShowDetails] = useState(false);

  const toggleDetails = () => setShowDetails(!showDetails);

  // Get score color based on value
  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-700";
    if (score >= 60) return "text-amber-600";
    return "text-red-600";
  };

  // Get progress bar color based on score
  const getProgressColor = (score) => {
    if (score >= 80) return "bg-green-600";
    if (score >= 60) return "bg-amber-500";
    return "bg-red-500";
  };

  return (
    <div className="mt-4 mb-6 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <div className="flex items-center">
          <DocumentTextIcon className="w-5 h-5 text-gray-700 mr-2" />
          <h3 className="text-lg font-semibold text-gray-800">ATS Score</h3>
        </div>
        <button
          onClick={toggleDetails}
          className="text-sm text-gray-600 font-medium flex items-center gap-1 hover:text-gray-900 transition-colors"
        >
          {showDetails ? "Show less" : "Show details"}
          {showDetails ? (
            <ChevronUpIcon className="w-4 h-4" />
          ) : (
            <ChevronDownIcon className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Score Display - Always Visible */}
      <div className="px-6 py-4 bg-gray-50">
        {/* <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-600">
            Resume Score
          </span>
          <div className="flex items-center">
            <span
              className={`text-xl font-bold ${getScoreColor(initialScore)}`}
            >
              {initialScore}%
            </span>
            <Tooltip
              title={
                initialScore >= 80
                  ? "Your resume meets ATS standards"
                  : "Your resume needs improvement to pass ATS"
              }
            >
              {initialScore >= 80 ? (
                <CheckCircleIcon className="w-5 h-5 text-green-600 ml-2" />
              ) : (
                <ExclamationCircleIcon className="w-5 h-5 text-amber-500 ml-2" />
              )}
            </Tooltip>
          </div>
        </div> */}

        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full ${getProgressColor(initialScore)}`}
            style={{ width: `${initialScore}%` }}
          ></div>
        </div>
      </div>

      {/* Collapsible Content */}
      <div
        className={`transition-all duration-300 ease-in-out overflow-hidden ${
          showDetails ? "max-h-[1000px]" : "max-h-0"
        }`}
      >
        <div className="px-6 py-4 border-t border-gray-100">
          {/* Keywords Section */}
          {keywords.length > 0 ? (
            <>
              <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                <CheckCircleIcon className="w-4 h-4 text-green-600 mr-1.5" />
                Included Keywords
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {keywords.map((keyword, idx) => (
                  <div
                    key={idx}
                    className="flex items-center px-3 py-2 bg-green-50 text-green-800 rounded-md border border-green-100"
                  >
                    <CheckCircleIcon className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    <Tooltip title={keyword}>
                      <span className="text-sm font-medium truncate max-w-full">
                        {keyword}
                      </span>
                    </Tooltip>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-4 text-gray-500">
              No keywords data available
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AtsScorePanel;
