// import { Tooltip } from "antd";
// import React, { useRef, useEffect, useState } from "react";

// const TONE_OPTIONS = [
//   {
//     label: "Informal",
//     description:
//       "Friendly and conversational — ideal for startups, creative teams, and companies with a casual culture.",
//   },
//   {
//     label: "Semi-Casual",
//     description:
//       "Balanced and relaxed — suitable for modern tech companies and collaborative environments.",
//   },
//   {
//     label: "Neutral",
//     description:
//       "Professional but not stiff — versatile tone that works well for most industries.",
//   },
//   {
//     label: "Semi-Formal",
//     description:
//       "More polished and structured — good for established companies or client-facing roles.",
//   },
//   {
//     label: "Formal",
//     description:
//       "Highly professional and serious — best for corporate, finance, law, or academic positions.",
//   },
// ];

// const ToneSlider = ({ value, onChange }) => {
//   const sliderRef = useRef(null);
//   const [thumbPosition, setThumbPosition] = useState(0);
//   const [showTooltip, setShowTooltip] = useState(false);

//   useEffect(() => {
//     const updateThumbPosition = () => {
//       if (sliderRef.current) {
//         const slider = sliderRef.current;
//         const min = parseInt(slider.min);
//         const max = parseInt(slider.max);
//         const percentage = (value - min) / (max - min);
//         const thumbOffset = 8; // Half of thumb width (16px)
//         const position = percentage * slider.offsetWidth - thumbOffset;
//         setThumbPosition(Math.max(0, position));
//       }
//     };

//     updateThumbPosition();
//     window.addEventListener("resize", updateThumbPosition);
//     return () => window.removeEventListener("resize", updateThumbPosition);
//   }, [value]);

//   return (
//     <div className="w-full px-4 relative">
//       <input
//         ref={sliderRef}
//         type="range"
//         min="0"
//         max="4"
//         value={value}
//         onChange={(e) =>
//           onChange(TONE_OPTIONS?.[e.target.value], parseInt(e.target.value))
//         }
//         onMouseEnter={() => setShowTooltip(true)}
//         onMouseLeave={() => setShowTooltip(false)}
//         className="w-full appearance-none h-2 rounded-full bg-gray-300 cursor-pointer"
//         style={{
//           background: `linear-gradient(to right, #0C98EE ${
//             (value / 4) * 100
//           }%, #d1d5db ${(value / 4) * 100}%)`,
//         }}
//       />

//       {/* Tooltip positioned at the thumb */}
//       <div
//         style={{
//           position: "absolute",
//           left: `${thumbPosition}px`,
//           top: "-10px",
//           width: "16px",
//           height: "16px",
//           pointerEvents: "none",
//         }}
//       >
//         {showTooltip && (
//           <Tooltip
//             title={TONE_OPTIONS?.[value]?.description}
//             placement="top"
//             visible={showTooltip}
//             overlayClassName="!z-50"
//           >
//             <div style={{ width: "100%", height: "100%" }} />
//           </Tooltip>
//         )}
//       </div>

//       {/* Labels under slider */}
//       <div className="relative flex justify-between text-sm text-center text-gray-700 mt-2">
//         {TONE_OPTIONS?.map((tone, index) => (
//           <div
//             key={index}
//             className={`flex-1 ${
//               index === 0
//                 ? "text-start"
//                 : index === 1
//                 ? "text-left"
//                 : index === 3
//                 ? "text-right"
//                 : index === 4
//                 ? "text-end"
//                 : "text-center"
//             }`}
//           >
//             {tone.label}
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default ToneSlider;

import { Tooltip } from "antd";
import React, { useRef } from "react";

const TONE_OPTIONS = [
  {
    label: "Casual",
    description:
      "Relaxed and conversational, great for startups and creative teams",
  },
  {
    label: "Friendly",
    description:
      "Warm and approachable, perfect for modern companies with open cultures",
  },
  {
    label: "Professional",
    description: "Balanced and business-like, works for most companies",
  },
  {
    label: "Formal",
    description:
      "Polished and structured, suitable for established corporations",
  },
  {
    label: "Executive",
    description:
      "Highly formal, ideal for traditional corporate environments and C-suite roles",
  },
];

const ToneSlider = ({ value, onChange }) => {
  const sliderRef = useRef(null);
  const selectedTone = TONE_OPTIONS[value];

  return (
    <div className="w-full">
      {/* Communication Tone Label */}
      <div className="">
        <h3 className="text-sm font-medium text-gray-900">
          Communication Tone
        </h3>
      </div>

      {/* Slider */}
      <input
        ref={sliderRef}
        type="range"
        min="0"
        max="4"
        value={value}
        onChange={(e) =>
          onChange(TONE_OPTIONS?.[e.target.value], parseInt(e.target.value))
        }
        className="w-full appearance-none h-2 rounded-full bg-gray-300 cursor-pointer accent-secondarybtn"
        style={{
          background: `linear-gradient(to right, #0C98EE ${
            (value / 4) * 100
          }%, #d1d5db ${(value / 4) * 100}%)`,
        }}
      />

      {/* Labels with Tooltips */}
      <div className="relative flex justify-between text-sm mt-2">
        {TONE_OPTIONS?.map((tone, index) => (
          // <Tooltip
          //   key={index}
          //   title={tone.description}
          //   placement="top"
          //   overlayClassName="!z-50"
          // >
          <div
            className={`flex-1 cursor-help ${
              index === 0
                ? "text-start"
                : index === 1
                ? "text-left"
                : index === 3
                ? "text-right"
                : index === 4
                ? "text-end"
                : "text-center"
            } ${
              value === index ? "text-blue-600 font-semibold" : "text-gray-700"
            }`}
          >
            {tone.label}
          </div>
          // </Tooltip>
        ))}
      </div>

      {/* Selected Tone Card */}
      <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <div className="text-sm">
          <span className="text-gray-700">Selected tone: </span>
          <span className="text-blue-600 font-semibold">
            {selectedTone.label}
          </span>
        </div>
        <p className="text-sm text-gray-600 mt-1">{selectedTone.description}</p>
      </div>
    </div>
  );
};

export default ToneSlider;
