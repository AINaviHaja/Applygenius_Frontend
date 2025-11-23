import React from "react";
import { Zap, Code } from "lucide-react";
import ToneSlider from "./ToneSlider";

function ApplicationStyleStep({ cvType, setCvType, tone, onChangeTone }) {
  return (
    <div className="space-y-6">
      {/* Choose Your Application Style */}
      <div>
        <div className="flex items-center gap-3 mb-3">
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              Choose Your Application Style
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Select the approach that best matches your target role
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {/* Quick Apply Option */}
          <label
            className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${
              cvType === "generic"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <input
              type="radio"
              name="cvType"
              value="generic"
              checked={cvType === "generic"}
              onChange={(e) => setCvType(e.target.value)}
              className="mt-1 w-4 h-4 text-blue-600 focus:ring-blue-500"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-900">
                  Generic tailored CV
                </span>
                {cvType === "generic" && (
                  <span className="px-2 py-0.5 text-xs font-medium text-blue-700 bg-blue-100 rounded-full">
                    Selected
                  </span>
                )}
              </div>
              {/* <p className="text-sm text-gray-600 mt-1">Generic Tailored</p> */}
              <p className="text-sm text-gray-500 mt-1">
                General-purpose CV optimized for broad appeal across industries
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Best for: Any role, any industry
              </p>
            </div>
          </label>

          {/* Tech Specialist Option */}
          <label
            className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${
              cvType === "developer_ai_ml"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <input
              type="radio"
              name="cvType"
              value="dev"
              checked={cvType === "dev"}
              onChange={(e) => setCvType(e.target.value)}
              className="mt-1 w-4 h-4 text-blue-600 focus:ring-blue-500"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Code className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-900">
                  Developer applying for AI/ML roles
                </span>
                {cvType === "dev" && (
                  <span className="px-2 py-0.5 text-xs font-medium text-blue-700 bg-blue-100 rounded-full">
                    Selected
                  </span>
                )}
              </div>
              {/* <p className="text-sm text-gray-600 mt-1">AI/ML Developer</p> */}
              <p className="text-sm text-gray-500 mt-1">
                Optimized for software engineers targeting AI, machine learning,
                and data science positions
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Best for: AI/ML engineering roles
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Fine-tune Your Tone */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <svg
            className="w-5 h-5 text-blue-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
            />
          </svg>
          <h3 className="text-base font-semibold text-gray-900">
            Fine-tune Your Tone
          </h3>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Adjust the formality level to match the company culture
        </p>
        <ToneSlider value={tone} onChange={onChangeTone} />
      </div>
    </div>
  );
}

export default ApplicationStyleStep;
