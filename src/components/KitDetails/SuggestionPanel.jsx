import { useState } from "react";

const SuggestionsPanel = ({
  suggestions = [],
  checkedList,
  setCheckedList,
  type,
}) => {
  const allIndexes = suggestions.map((_, idx) => idx);

  console.log(checkedList, "checkedList", suggestions);
  const isAllSelected =
    checkedList.length === allIndexes.length && allIndexes.length > 0;
  const isIndeterminate =
    checkedList.length > 0 && checkedList.length < allIndexes.length;

  const handleToggleAll = () => {
    setCheckedList(isAllSelected ? [] : [...allIndexes]);
  };

  const handleToggleOne = (idx) => {
    setCheckedList((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <div className="mt-10">
      {/* Title and Select All */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Our Suggestions</h2>
        {type != "view" && (
          <div
            className="flex items-center space-x-2 cursor-pointer"
            onClick={handleToggleAll}
          >
            <div className="w-5 h-5 border border-gray-400 rounded flex items-center justify-center bg-white">
              {isAllSelected && (
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#15803D" // ✅ Green check
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
              {isIndeterminate && (
                <div className="w-3 h-0.5 bg-blue-600 rounded" />
              )}
            </div>
            <span className="text-sm text-gray-700">Select All</span>
          </div>
        )}
      </div>

      {/* Suggestion Cards */}
      <div className="space-y-4">
        {suggestions.map((suggestion, idx) => (
          <div
            key={idx}
            className="flex items-start border border-gray-200 rounded-lg p-4 shadow-sm bg-white cursor-pointer"
            onClick={() => handleToggleOne(idx)}
          >
            <div className="mt-1 mr-4 flex items-center">
              {type != "view" && (
                <div className="w-5 h-5 border border-gray-400 rounded flex items-center justify-center bg-white">
                  {checkedList.includes(idx) && (
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#15803D" // ✅ Green check
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </div>
              )}
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                {suggestion.title || "Suggestion Title"}
              </h3>
              <span className="inline-block px-2 py-0.5 text-xs bg-gray-100 border rounded-full text-gray-600 font-medium mb-2">
                {suggestion.type || "General"}
              </span>
              <p className="text-gray-700 text-sm leading-relaxed">
                {suggestion.description ||
                  "Suggestion description goes here..."}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SuggestionsPanel;
