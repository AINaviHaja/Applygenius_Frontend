import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRightIcon, ChevronDownIcon } from "lucide-react";
import PhoneNumberInput from "../components/PhoneNumberInput";
import { useDispatch, useSelector } from "react-redux";
import { getAxios } from "../../api/axiosInstance";
import Cookies from "js-cookie";
import { message } from "antd";
import {
  setInitProfileInfo,
  setProfileInfo,
} from "../store/slices/resumeSlice";
import { setUserProfileInfo } from "../store/slices/authSlice";

function JobProfileScreen({
  isModal = false,
  onNext = null,
  originalFile,
  setOriginalFile,
  userInfo,
  setUserInfo,
}) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { profileInfo, initProfileInfo } = useSelector((state) => state.resume);
  console.log(profileInfo, "profile info");
  // console.log(profileInfo, "profile info");
  const [formData, setFormData] = useState({
    // fullName:
    //   (profileInfo?.firstName || profileInfo?.firstname || "") +
    //   " " +
    //   (profileInfo?.lastName || profileInfo?.lastname || ""), // Pre-filled from resume/LinkedIn
    firstName: initProfileInfo?.firstName || initProfileInfo?.firstname || "",
    lastName: initProfileInfo?.lastName || initProfileInfo?.lastname || "",
    jobTitle: initProfileInfo?.jobTitle || initProfileInfo?.jobtitle || "",
    phoneNumber:
      initProfileInfo?.phoneNumber || initProfileInfo?.phonenumber || "",
    linkedinUrl:
      initProfileInfo?.linkedinProfile ||
      initProfileInfo?.linkedinprofile ||
      "",
    location:
      initProfileInfo?.location?.city && initProfileInfo?.location?.country
        ? `${initProfileInfo.location.city}, ${initProfileInfo.location.country}`
        : initProfileInfo?.location?.city ||
          initProfileInfo?.location?.country ||
          initProfileInfo?.location ||
          "",
    // experienceLevel: "Entry Level",
    // minSalary: 5000,
    // jobTypes: {
    //   fulltime: true,
    //   parttime: false,
    // },
  });

  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showExperienceDropdown, setShowExperienceDropdown] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [locationSearch, setLocationSearch] = useState("");
  const userid = Cookies.get("userid");

  // Sample location data
  const locations = ["London, UK", "India", "Remote"];

  // Sample experience levels
  const experienceLevels = [
    "Entry Level",
    "Junior (1-3 years)",
    "Mid-Level (3-5 years)",
    "Senior (5-8 years)",
    "Lead (8+ years)",
    "Executive",
  ];

  // Sample currencies
  const currencies = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "SGD", "INR"];

  // Filter locations based on search
  const filteredLocations = locations.filter((location) =>
    location.toLowerCase().includes(locationSearch.toLowerCase())
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhoneNumberChange = (value) => {
    setFormData((prev) => ({ ...prev, phoneNumber: value }));
  };

  const handleJobTypeChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      jobType: e.target.value, // Directly store "Full-time" or "Part-time"
    }));
  };

  const handleLocationSelect = (location) => {
    setFormData((prev) => ({ ...prev, location }));
    setShowLocationDropdown(false);
  };

  const handleExperienceSelect = (experienceLevel) => {
    setFormData((prev) => ({ ...prev, experienceLevel }));
    setShowExperienceDropdown(false);
  };

  const handleCurrencySelect = (currency) => {
    setFormData((prev) => ({ ...prev, currency }));
    setShowCurrencyDropdown(false);
  };

  const checkdata = {
    firstName: formData?.firstName,
    lastName: formData?.lastName,
    jobTitle: formData?.jobTitle,
    phoneNumber: formData?.phoneNumber,
    linkedinProfile: formData?.linkedinUrl,
    location: formData?.location,
    // experienceLevel: formData?.experienceLevel,
    // minSalary: formData?.minSalary,
    // jobType: formData.jobType,
  };
  console.log(checkdata, "check data");
  // console.log(formData.jobType, "check job types");
  const handleSubmit = (e) => {
    e.preventDefault();
    const postData = {
      userid: userid,
      profile: {
        firstName: formData?.firstName,
        lastName: formData?.lastName,
        jobTitle: formData?.jobTitle,
        phoneNumber: formData?.phoneNumber,
        linkedinProfile: formData?.linkedinUrl,
        location: formData?.location,
        // experienceLevel: formData?.experienceLevel,
        // minSalary: formData?.minSalary,
        // jobType: formData.jobType,
      },
    };
    getAxios("updateprofile-v2", "patch", postData, false)
      .then((res) => {
        console.log(res?.[0], "updated profile data");
        dispatch(setInitProfileInfo(res?.[0]?.profile));
        console.log(res?.[0], "updated profile info");
        setUserInfo(res?.[0]);
        // console.log(res);
        onNext();
      })
      .catch((e) => {
        // console.log(e);
        message.error("Error on updating job profile");
      });

    // if (isModal && onNext) {
    //   onNext();
    // } else {
    //   navigate("/create-application-kit", {
    //     state: {
    //       resumeData: {
    //         name: formData.fullName,
    //         title: formData.jobTitle,
    //         fileName: "resume.pdf",
    //       },
    //     },
    //   }); // Navigate to next step
    // }
  };

  // Check if form is valid
  const isFormValid = formData?.firstName?.trim() !== "";
  // &&
  // formData?.jobTitle?.trim() !== "" &&
  // formData?.phoneNumber?.trim() !== ""
  // formData?.location?.trim() !== "" &&
  // formData?.experienceLevel?.trim() !== "";

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        !event.target.closest(".location-dropdown") &&
        !event.target.closest(".location-input")
      ) {
        setShowLocationDropdown(false);
      }
      if (
        !event.target.closest(".experience-dropdown") &&
        !event.target.closest(".experience-input")
      ) {
        setShowExperienceDropdown(false);
      }
      if (
        !event.target.closest(".currency-dropdown") &&
        !event.target.closest(".currency-input")
      ) {
        setShowCurrencyDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const modalContent = (
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl px-8 py-4 z-10 max-h-[95vh] overflow-y-auto scrollbar-hide">
      <h1 className="text-2xl font-bold text-gray-900 text-center">
        Review & Confirm Your Profile
      </h1>
      <p className="text-gray-600 text-center mt-2 mb-6">
        Almost there! Review your details before we generate your application
        kit.
      </p>

      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-6 gap-4">
        <div className="flex flex-col items-center">
          <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-semibold">
            ✓
          </div>
          <div className="text-sm font-medium text-gray-900 mt-2 whitespace-nowrap">
            Resume
          </div>
        </div>
        <div className="w-20 h-[1px] bg-gray-300"></div>
        <div className="flex flex-col items-center">
          <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
            2
          </div>
          <div className="text-sm font-medium text-gray-900 mt-2 whitespace-nowrap">
            Profile
          </div>
        </div>
        <div className="w-20 h-[1px] bg-gray-300"></div>
        <div className="flex flex-col items-center opacity-50">
          <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center font-semibold">
            3
          </div>
          <div className="text-sm font-medium text-gray-900 mt-2 whitespace-nowrap">
            Details
          </div>
        </div>
        <div className="w-20 h-[1px] bg-gray-300"></div>
        <div className="flex flex-col items-center opacity-50">
          <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center font-semibold">
            4
          </div>
          <div className="text-sm font-medium text-gray-900 mt-2 whitespace-nowrap">
            Style
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="space-y-2">
        {/* Full Name */}
        <div>
          <label
            htmlFor="firstName"
            className="block text-sm font-medium text-gray-700"
          >
            First Name
            <span style={{ color: "red" }}>*</span>
          </label>
          <input
            type="text"
            id="firstName"
            name="firstName"
            value={formData.firstName}
            onChange={handleInputChange}
            className="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter your full name as it should appear on applications."
            title="Enter your full name as it should appear on applications."
          />
        </div>

        <div>
          <label
            htmlFor="lastName"
            className="block text-sm font-medium text-gray-700"
          >
            Last Name
            <span style={{ color: "red" }}>*</span>
          </label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            value={formData.lastName}
            onChange={handleInputChange}
            className="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter your full name as it should appear on applications."
            title="Enter your full name as it should appear on applications."
          />
        </div>

        {/* Job Title */}
        <div>
          <label
            htmlFor="jobTitle"
            className="block text-sm font-medium text-gray-700"
          >
            Job Title You're Looking For
          </label>
          <input
            type="text"
            id="jobTitle"
            name="jobTitle"
            value={formData.jobTitle}
            onChange={handleInputChange}
            className="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter the job title you’re applying for (e.g., Head of AI)."
            title="Enter the job title you’re applying for (e.g., Head of AI)."
          />
        </div>

        {/* Phone Number */}
        <div>
          <label
            htmlFor="phoneNumber"
            className="block text-sm font-medium text-gray-700"
          >
            Phone Number
            {/* <span style={{ color: "red" }}>*</span> */}
          </label>
          <input
            type="tel"
            id="phoneNumber"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleInputChange}
            className="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="+1 555 1234 555"
            title="+1 555 1234 555"
          />
        </div>

        {/* LinkedIn URL */}
        <div>
          <label
            htmlFor="linkedinUrl"
            className="block text-sm font-medium text-gray-700"
          >
            LinkedIn URL
          </label>
          <input
            type="text"
            id="linkedinUrl"
            name="linkedinUrl"
            value={formData.linkedinUrl}
            onChange={handleInputChange}
            className="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Paste your LinkedIn profile link (optional but recommended)."
            title="Paste your LinkedIn profile link (optional but recommended)."
          />
        </div>

        {/* Location/City */}
        <div className="relative">
          <label
            htmlFor="location"
            className="block text-sm font-medium text-gray-700"
          >
            Location
          </label>
          <input
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleInputChange}
            className="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter your city and country (e.g., London, UK) for job relevance."
            title="Enter your city and country (e.g., London, UK) for job relevance."
          />
          {/* <div
            className="location-input w-full p-3 border border-gray-300 rounded-lg flex justify-between items-center cursor-pointer"
            onClick={() => setShowLocationDropdown(true)}
          >
            <span
              className={formData.location ? "text-gray-900" : "text-gray-400"}
            >
              {formData.location || "City, Country (e.g., London, UK)"}
            </span>
            <ChevronDownIcon className="h-5 w-5 text-gray-400" />
          </div> */}

          {/* {showLocationDropdown && (
            <div className="location-dropdown absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              <div className="p-2 sticky top-0 bg-white border-b">
                <input
                  type="text"
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  placeholder="Search locations..."
                  autoFocus
                />
              </div>
              <div>
                {filteredLocations.map((location) => (
                  <div
                    key={location}
                    className="p-3 hover:bg-gray-100 cursor-pointer"
                    onClick={() => handleLocationSelect(location)}
                  >
                    {location}
                  </div>
                ))}
                {filteredLocations.length === 0 && (
                  <div className="p-3 text-gray-500">No locations found</div>
                )}
              </div>
            </div>
          )} */}
        </div>

        {/* Experience Level */}
        {/* <div className="relative">
          <label
            htmlFor="experienceLevel"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Experience Level
          </label>
          <div
            className="experience-input w-full p-3 border border-gray-300 rounded-lg flex justify-between items-center cursor-pointer"
            onClick={() => setShowExperienceDropdown(true)}
          >
            <span
              className={
                formData.experienceLevel ? "text-gray-900" : "text-gray-400"
              }
            >
              {formData.experienceLevel || "Select your experience level"}
            </span>
            <ChevronDownIcon className="h-5 w-5 text-gray-400" />
          </div>

          {showExperienceDropdown && (
            <div className="experience-dropdown absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {experienceLevels.map((level) => (
                <div
                  key={level}
                  className="p-3 hover:bg-gray-100 cursor-pointer"
                  onClick={() => handleExperienceSelect(level)}
                >
                  {level}
                </div>
              ))}
            </div>
          )}
        </div> */}

        {/* Minimum Salary */}
        {/* <div>
          <label
            htmlFor="minSalary"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Minimum Salary (Optional)
          </label>
          <div className="flex">
            <div className="relative currency-input">
              </div>
            <input
              type="text"
              id="minSalary"
              name="minSalary"
              value={formData.minSalary}
              onChange={handleInputChange}
              className="flex-1 p-3 border border-gray-300 rounded-r-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter expected salary (Select currency first)"
            />
          </div>
        </div> */}

        {/* Job Type */}
        {/* <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Job Type
          </label>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center">
              <input
                type="radio"
                id="fulltime"
                name="jobType"
                value="Full-time"
                checked={formData.jobType === "Full-time"}
                onChange={handleJobTypeChange}
                className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label
                htmlFor="fulltime"
                className="ml-2 block text-sm text-gray-700"
              >
                Full-time
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                id="parttime"
                name="jobType"
                value="Part-time"
                checked={formData.jobType === "Part-time"}
                onChange={handleJobTypeChange}
                className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label
                htmlFor="parttime"
                className="ml-2 block text-sm text-gray-700"
              >
                Part-time
              </label>
            </div>
          </div>
        </div> */}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end mt-4  bottom-0 pt-4 bg-white">
        <button
          onClick={handleSubmit}
          disabled={!isFormValid}
          className={`
            px-6 py-2 rounded-lg font-medium flex items-center
            ${
              isFormValid
                ? "bg-blue-500 text-white hover:bg-blue-600"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }
          `}
          // className="px-6 py-2 rounded-lg font-medium flex items-center bg-blue-500 text-white hover:bg-blue-600"
        >
          Confirm & Continue
          <ArrowRightIcon className="ml-2 h-4 w-4" />
        </button>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
        {modalContent}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center">
      {modalContent}
    </div>
  );
}

export default JobProfileScreen;
