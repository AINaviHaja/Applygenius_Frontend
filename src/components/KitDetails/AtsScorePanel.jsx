import { useState } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline";
import { Tooltip } from "antd";

const AtsScorePanel = ({
  initialScore = 100,
  tailoredScore = 100,
  keywords = [],
}) => {
  console.log("AtsScorePanel", keywords);
  const [showDetails, setShowDetails] = useState(false);

  const toggleDetails = () => setShowDetails(!showDetails);

  // Dynamic progress percentage between initial and tailored
  const progressPercent = Math.min(100, Math.max(initialScore, 0));

  return (
    <div className="mt-4 mb-6 bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-4 bg-gradient-to-b from-gray-50 to-white">
        <h3 className="text-lg font-semibold text-gray-800 tracking-tight">
          ATS Score
        </h3>
        <button
          onClick={toggleDetails}
          className="text-sm text-blue-600 font-medium flex items-center gap-1 hover:underline transition-all"
        >
          {showDetails ? "Show less" : "Show more"}
          {showDetails ? (
            <ChevronUpIcon className="w-4 h-4" />
          ) : (
            <ChevronDownIcon className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Collapsible Content */}
      <div
        className={`transition-all duration-300 ease-in-out overflow-hidden ${
          showDetails ? "max-h-[1000px] py-4 px-5" : "max-h-0"
        }`}
      >
        {/* Scores */}
        {/* <div className="flex items-center justify-between mb-3 text-gray-700">
          <div className="text-center">
            <p className="text-3xl font-extrabold text-black">
              {initialScore}%
            </p>
            <p className="text-xs font-medium text-gray-500">Initial score</p>
          </div>
          <div className="text-center">
            <p className="text-xs font-medium text-gray-500">
              <span className="text-3xl font-extrabold text-black">
                {" "}
                {tailoredScore}%
              </span>{" "}
              Tailored
            </p>
          </div>
        </div>

        <div className="relative w-full h-2 bg-gray-300 rounded-full my-3">
          <div
            className="absolute h-2 bg-green-500 rounded-full transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div> */}
        <div className="mb-3 bg-white rounded-lg shadow-sm">
          <div className="flex items-center justify-end">
            <Tooltip title="Your resume meets ATS and recruiter standards">
              <span className="text-sm font-semibold text-gray-700">
                100% Resume Score
              </span>
            </Tooltip>
          </div>
          <div className="w-full bg-gray-300 rounded-full h-2 mt-2">
            <div
              className="bg-green-500 h-2 rounded-full"
              style={{ width: "100%" }}
            ></div>
          </div>
        </div>
        {/* Keywords */}
        {keywords.length > 0 && (
          <>
            <h4 className="text-sm font-semibold text-gray-800 mb-2">
              Keywords Added
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 text-sm text-gray-700">
              {keywords.map((keyword, idx) => (
                <div
                  key={idx}
                  className="flex items-start space-x-1 text-gray-700 min-w-0 break-words"
                >
                  <span className="text-green-500 font-bold mt-0.5">✔</span>
                  <span className="break-words">{keyword}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AtsScorePanel;
