// import { useState } from "react";
// import {
//   CheckCircleIcon,
//   LightBulbIcon,
//   PencilSquareIcon,
//   AcademicCapIcon,
//   WrenchScrewdriverIcon,
//   DocumentTextIcon,
//   SparklesIcon,
//   ChevronDownIcon,
//   ChevronUpIcon,
//   CheckIcon,
// } from "@heroicons/react/24/outline";
// import { motion } from "framer-motion";

// const SuggestionsPanel = ({
//   suggestions = [],
//   checkedList,
//   setCheckedList,
//   type,
// }) => {
//   const allIndexes = suggestions.map((_, idx) => idx);
//   const [expandedSuggestion, setExpandedSuggestion] = useState(null);

//   const isAllSelected =
//     checkedList.length === allIndexes.length && allIndexes.length > 0;
//   const isIndeterminate =
//     checkedList.length > 0 && checkedList.length < allIndexes.length;

//   const handleToggleAll = () => {
//     setCheckedList(isAllSelected ? [] : [...allIndexes]);
//   };

//   const handleToggleOne = (idx) => {
//     setCheckedList((prev) =>
//       prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
//     );
//   };

//   const toggleExpand = (idx) => {
//     setExpandedSuggestion(expandedSuggestion === idx ? null : idx);
//   };

//   // Get icon based on suggestion type
//   const getSuggestionIcon = (type) => {
//     switch (type) {
//       case "summary":
//         return <DocumentTextIcon className="w-6 h-6 text-blue-600" />;
//       case "experience":
//         return <PencilSquareIcon className="w-6 h-6 text-purple-600" />;
//       case "skills":
//         return <WrenchScrewdriverIcon className="w-6 h-6 text-emerald-600" />;
//       case "education":
//         return <AcademicCapIcon className="w-6 h-6 text-amber-600" />;
//       default:
//         return <LightBulbIcon className="w-6 h-6 text-orange-500" />;
//     }
//   };

//   // Get background color based on suggestion type
//   const getSuggestionBgColor = (type, isSelected) => {
//     if (isSelected) return "bg-green-50 border-green-200";

//     switch (type) {
//       case "summary":
//         return "bg-blue-50 border-blue-200";
//       case "experience":
//         return "bg-purple-50 border-purple-200";
//       case "skills":
//         return "bg-emerald-50 border-emerald-200";
//       case "education":
//         return "bg-amber-50 border-amber-200";
//       default:
//         return "bg-orange-50 border-orange-200";
//     }
//   };

//   // Get text color based on suggestion type
//   const getSuggestionTextColor = (type) => {
//     switch (type) {
//       case "summary":
//         return "text-blue-700";
//       case "experience":
//         return "text-purple-700";
//       case "skills":
//         return "text-emerald-700";
//       case "education":
//         return "text-amber-700";
//       default:
//         return "text-orange-700";
//     }
//   };

//   return (
//     <div className="mt-10">
//       {/* Title and Select All */}
//       <div className="flex justify-between items-center mb-6">
//         <h2 className="text-xl font-bold text-gray-800 flex items-center">
//           <SparklesIcon className="w-6 h-6 mr-2 text-purple-500" />
//           <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
//             Our Suggestions
//           </span>
//         </h2>
//         {type !== "view" && (
//           <div
//             className="flex items-center space-x-2 cursor-pointer bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-full transition-colors"
//             onClick={handleToggleAll}
//           >
//             <div
//               className={`w-5 h-5 rounded-md flex items-center justify-center ${
//                 isAllSelected
//                   ? "bg-green-600"
//                   : "border border-gray-400 bg-white"
//               }`}
//             >
//               {isAllSelected && <CheckIcon className="w-4 h-4 text-white" />}
//               {isIndeterminate && (
//                 <div className="w-3 h-0.5 bg-blue-600 rounded" />
//               )}
//             </div>
//             <span className="text-sm text-gray-700 font-medium">
//               Select All
//             </span>
//           </div>
//         )}
//       </div>

//       {/* Suggestion Cards */}
//       <div className="space-y-4">
//         {suggestions.map((suggestion, idx) => {
//           const isSelected = checkedList.includes(idx);
//           const isExpanded = expandedSuggestion === idx;
//           const bgColorClass = getSuggestionBgColor(
//             suggestion.type,
//             isSelected
//           );
//           const textColorClass = getSuggestionTextColor(suggestion.type);

//           return (
//             <motion.div
//               key={idx}
//               initial={{ opacity: 0, y: 10 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ duration: 0.3, delay: idx * 0.1 }}
//               className={`border rounded-xl overflow-hidden transition-all duration-300 ${
//                 isExpanded ? "shadow-md" : "shadow-sm"
//               } ${
//                 isSelected
//                   ? "border-green-300 ring-1 ring-green-200"
//                   : `border-gray-200 ${bgColorClass}`
//               }`}
//             >
//               {/* Header - Always visible */}
//               <div
//                 className={`flex items-start p-4 cursor-pointer hover:bg-opacity-80 transition-colors ${
//                   isExpanded ? "border-b border-gray-200" : ""
//                 }`}
//                 onClick={() => toggleExpand(idx)}
//               >
//                 {/* Left: Icon */}
//                 <div className="mr-3 mt-0.5 p-2 rounded-full bg-white shadow-sm">
//                   {getSuggestionIcon(suggestion.type)}
//                 </div>

//                 {/* Middle: Title & Description */}
//                 <div className="flex-1">
//                   <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3">
//                     <h3 className={`text-lg font-semibold ${textColorClass}`}>
//                       {suggestion.title || "Suggestion Title"}
//                     </h3>
//                     {/* <span
//                       className={`inline-block px-2.5 py-1 text-xs rounded-full font-medium mt-1 sm:mt-0 w-fit ${
//                         isSelected
//                           ? "bg-green-100 text-green-700"
//                           : `${bgColorClass} ${textColorClass}`
//                       }`}
//                     >
//                       {suggestion.type || "General"}
//                     </span> */}
//                   </div>
//                   <p
//                     className={`text-gray-700 text-sm leading-relaxed mt-1.5 p-2

//                     `}
//                   >
//                     {suggestion.description ||
//                       "Suggestion description goes here..."}
//                   </p>
//                 </div>

//                 {/* ✅ Checkbox on Right */}
//                 {type !== "view" && (
//                   <div
//                     className="ml-4 mt-1"
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       handleToggleOne(idx);
//                     }}
//                   >
//                     <div
//                       className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
//                         isSelected
//                           ? "bg-green-600"
//                           : "border border-gray-400 bg-white hover:bg-gray-100"
//                       }`}
//                     >
//                       {isSelected && (
//                         <CheckIcon className="w-4 h-4 text-white" />
//                       )}
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </motion.div>
//           );
//         })}
//       </div>

//       {/* Empty state */}
//       {suggestions.length === 0 && (
//         <div className="text-center py-12 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-gray-200 shadow-sm">
//           <div className="w-16 h-16 mx-auto bg-white rounded-full flex items-center justify-center shadow-md">
//             <LightBulbIcon className="w-8 h-8 text-yellow-500" />
//           </div>
//           <h3 className="mt-4 text-lg font-medium text-gray-900">
//             No suggestions available
//           </h3>
//           <p className="mt-2 text-sm text-gray-600 max-w-md mx-auto">
//             Your resume already looks great! We don't have any specific
//             improvements to suggest at this time.
//           </p>
//         </div>
//       )}
//     </div>
//   );
// };

// export default SuggestionsPanel;

import { useState } from "react";
import {
  CheckCircleIcon,
  LightBulbIcon,
  PencilSquareIcon,
  AcademicCapIcon,
  WrenchScrewdriverIcon,
  DocumentTextIcon,
  SparklesIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";
import { motion } from "framer-motion";

const SuggestionsPanel = ({
  suggestions = [],
  checkedList,
  setCheckedList,
  type,
}) => {
  const allIndexes = suggestions.map((_, idx) => idx);
  const [expandedSuggestion, setExpandedSuggestion] = useState(null);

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

  const toggleExpand = (idx) => {
    setExpandedSuggestion(expandedSuggestion === idx ? null : idx);
  };

  const getSuggestionIcon = (type) => {
    switch (type) {
      case "summary":
        return <DocumentTextIcon className="w-6 h-6 text-gray-600" />;
      case "experience":
        return <PencilSquareIcon className="w-6 h-6 text-gray-600" />;
      case "skills":
        return <WrenchScrewdriverIcon className="w-6 h-6 text-gray-600" />;
      case "education":
        return <AcademicCapIcon className="w-6 h-6 text-gray-600" />;
      default:
        return <LightBulbIcon className="w-6 h-6 text-gray-600" />;
    }
  };

  return (
    <div className="mt-10">
      {/* Title and Select All */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 flex items-center">
          <SparklesIcon className="w-6 h-6 mr-2 text-purple-500" />
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Our Suggestions
          </span>
        </h2>
        {type !== "view" && (
          <div
            className="flex items-center space-x-2 cursor-pointer bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-full transition-colors"
            onClick={handleToggleAll}
          >
            <div
              className={`w-5 h-5 rounded-md flex items-center justify-center ${
                isAllSelected
                  ? "bg-green-600"
                  : "border border-gray-400 bg-white"
              }`}
            >
              {isAllSelected && <CheckIcon className="w-4 h-4 text-white" />}
              {isIndeterminate && (
                <div className="w-3 h-0.5 bg-blue-600 rounded" />
              )}
            </div>
            <span className="text-sm text-gray-700 font-medium">
              Select All
            </span>
          </div>
        )}
      </div>

      {/* Suggestion Cards */}
      <div className="space-y-4">
        {suggestions.map((suggestion, idx) => {
          const isSelected = checkedList.includes(idx);
          const isExpanded = expandedSuggestion === idx;

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.1 }}
              className={`border rounded-xl bg-white overflow-hidden transition-all duration-300 shadow-sm ${
                isExpanded ? "ring-1 ring-gray-200" : ""
              }`}
            >
              <div
                className="flex items-start p-4 cursor-pointer hover:bg-gray-50 transition"
                onClick={() => toggleExpand(idx)}
              >
                {/* Icon */}
                <div className="mr-3 mt-0.5 p-2 rounded-full bg-gray-100 shadow-sm">
                  {getSuggestionIcon(suggestion.type)}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {suggestion.title || "Suggestion Title"}
                  </h3>
                  <p className="text-gray-700 text-sm leading-relaxed mt-1.5 p-1">
                    {suggestion.description ||
                      "Suggestion description goes here..."}
                  </p>
                </div>

                {/* Checkbox */}
                {type !== "view" && (
                  <div
                    className="ml-4 mt-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleOne(idx);
                    }}
                  >
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${
                        isSelected
                          ? "bg-green-600"
                          : "border border-gray-400 bg-white hover:bg-gray-100"
                      }`}
                    >
                      {isSelected && (
                        <CheckIcon className="w-4 h-4 text-white" />
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Empty State */}
      {suggestions.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200 shadow-sm">
          <div className="w-16 h-16 mx-auto bg-white rounded-full flex items-center justify-center shadow-md">
            <LightBulbIcon className="w-8 h-8 text-yellow-500" />
          </div>
          <h3 className="mt-4 text-lg font-medium text-gray-900">
            No suggestions available
          </h3>
          <p className="mt-2 text-sm text-gray-600 max-w-md mx-auto">
            Your resume already looks great! We don't have any specific
            improvements to suggest at this time.
          </p>
        </div>
      )}
    </div>
  );
};

export default SuggestionsPanel;
