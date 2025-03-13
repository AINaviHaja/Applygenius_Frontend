import { useState, Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, Transition } from "@headlessui/react";
import {
  PlusIcon,
  EyeIcon,
  XMarkIcon,
  DocumentIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import ResumeUploadModal from "../components/ResumeUploadModal";
import ApplicationKitModal from "../components/ApplicationKitModal";
import {
  setShowModal,
  setData,
  setJobData,
  setJobLoading,
  setJobError,
  setLoading,
  setError,
} from "../store/slices/applicationKitSlice";
import {
  setIsNewUser,
  setOnboardingComplete,
  setUserProfileInfo,
} from "../store/slices/authSlice";
import CoverLetterModal from "../components/CoverLetterModal";
import { getAxios } from "../../api/axiosInstance";
import axios from "axios";
import UploadScreen from "./UploadScreen";
import JobProfileScreen from "./JobProfileScreen";
import CreateApplicationKit from "./CreateApplicationKit";
import Cookies from "js-cookie";
import HtmlPreview from "../components/htmlPreview";
import html2canvas from "html2canvas";
import { message } from "antd";
import Button from "../components/ui/Button";

function Applications() {
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedCV, setSelectedCV] = useState(null);
  const [openView, setOpenView] = useState(false);
  const [showCoverLetter, setShowCoverLetter] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1); // 1: Upload, 2: Profile, 3: Application Kit
  const dispatch = useDispatch();
  const [loadingType, setLoadingType] = useState("");
  const { showModal, jobData, jobIsLoading, jobError } = useSelector(
    (state) => state.applicationKit
  );
  const { isNewUser, onboardingComplete, userProfileInfo } = useSelector(
    (state) => state.auth
  );
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const userid = Cookies.get("userid");
  const getRole = Cookies.get("role");

  // Show onboarding flow for new users
  useEffect(() => {
    if (isNewUser && !onboardingComplete) {
      setOnboardingStep(1);
    }
  }, [isNewUser, onboardingComplete]);

  const getJobApplicationData = () => {
    dispatch(setJobData([])); // Clear previous data before new request
    dispatch(setJobLoading(true)); // Set loading true
    let data = JSON.stringify({
      userid: userid,
    });

    // Call API with GET method using query parameters
    getAxios("get-appkit", "post", data, false)
      .then((res) => {
        if (res?.length > 0 && Object.keys(res[0]).length > 0) {
          dispatch(setJobData(res));
          dispatch(setJobLoading(false));
        } else {
          dispatch(setJobLoading(false));
          // dispatch(setJobError(e?.message || "Something went wrong"));
        }
      })
      .catch((e) => {
        dispatch(setJobLoading(false));
        dispatch(setJobError(e?.message || "Something went wrong"));
        message.error("Error on getting application kit data");
      });
  };

  useEffect(() => {
    getJobApplicationData();
  }, []);

  const handleViewApplication = (application) => {
    dispatch(setData(null));
    dispatch(setLoading(true));
    setLoadingType("view");
    const data = {
      application_kit_id: application._id,
    };
    setOpenView(true);
    getAxios("cvdata", "post", data, false)
      .then((res) => {
        // dispatch(setLoading(false));
        // dispatch(setError(null));
        dispatch(
          setData({
            coverLetter: application?.coverLetter,
            templates: res?.[0],
            followUp: application?.followUp,
            application_kit_id: application._id,
          })
        );
      })
      .catch((e) => {
        dispatch(setLoading(false));
        dispatch(setError(e?.message || "Something went wrong"));
        dispatch(setData(null));
        message.error("Error on getting application kit data");
      });
    // Update the Redux store with the application data
  };

  const handleOpenCoverLetter = (application) => {
    setSelectedCV(application);
    setShowCoverLetter(true);
  };

  const handleNextStep = () => {
    setOnboardingStep((prev) => prev + 1);
  };

  const handleCompleteOnboarding = () => {
    dispatch(setOnboardingComplete(true));
    setOnboardingStep(0);
    setOpenView(true);
  };

  const LoadingSkeleton = () => (
    <div className="bg-white shadow-lg rounded-lg p-6">
      <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
    </div>
  );

  // console.log(isNewUser, "is new user");
  // Render onboarding modals for new users
  const renderOnboardingModal = () => {
    if (!isNewUser || onboardingComplete) return null;

    switch (onboardingStep) {
      case 1:
        return <UploadScreen isModal={true} onNext={handleNextStep} />;
      case 2:
        return <JobProfileScreen isModal={true} onNext={handleNextStep} />;
      case 3:
        return (
          <CreateApplicationKit
            isModal={true}
            onComplete={handleCompleteOnboarding}
          />
        );
      default:
        return null;
    }
  };

  const handleOpenResume = async (application) => {
    try {
      // 🔹 Step 1: Fetch Resume Data
      const data = { application_kit_id: application._id };
      const response = await getAxios("cvdata", "post", data, false);

      if (!response || response.length === 0) {
        message.warning("No resume data found!");
        return;
      }
      const resumeData = response?.[0];
      // console.log(resumeData, "check resume data");

      let processedHtml = await HtmlPreview(resumeData, userProfileInfo);

      // console.log(processedHtml, "check processed html");
      if (!processedHtml) {
        message.warning("Failed to generate resume preview!");
        return;
      }

      // console.log(processedHtml, "Processed HTML");

      // 🔹 Step 3: Convert Processed HTML to Image
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = processedHtml;

      // ✅ Apply styles to ensure full capture
      tempDiv.style.position = "absolute";
      tempDiv.style.left = "-9999px"; // Hide from viewport
      tempDiv.style.width = "fit-content"; // Ensure full width capture
      // tempDiv.style.padding = "20px"; // Add padding to prevent cutting off

      document.body.appendChild(tempDiv);

      const canvas = await html2canvas(tempDiv, {
        scale: 3, // ✅ Higher scale for better resolution
        useCORS: true, // ✅ Handle cross-origin images
        scrollX: 0,
        scrollY: 0,
        windowWidth: tempDiv.scrollWidth, // ✅ Ensure full width is captured
        windowHeight: tempDiv.scrollHeight, // ✅ Ensure full height is captured
      });

      document.body.removeChild(tempDiv);
      const imageUrl = canvas.toDataURL("image/png");

      // 🔹 Step 4: Open Image in New Tab
      const newTab = window.open("", "_blank");
      if (!newTab) {
        alert("Popup blocked! Please allow pop-ups.");
        return;
      }

      setTimeout(() => {
        // Use a wider fixed width and center the image
        newTab.document.write(`
          <html>
            <head>
              <title>${
                resumeData?.firstName + " " + resumeData?.lastName
              }</title>
              <style>
                body {
                  margin: 0;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  background: #f5f5f5;
                }
                .resume-container {
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  width: 50vw;
                  height: auto;
                  padding: 20px;
                  background: white;
                  border-radius: 10px;
                  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.2);
                }
                img {
                  width: 100%;
                }
              </style>
            </head>
            <body>
              <div class="resume-container">
                <img src="${imageUrl}" alt="Resume Preview">
              </div>
            </body>
          </html>
        `);
      }, 500);
    } catch (error) {
      console.error("Error loading resume:", error);
      message.error("Failed to load resume.");
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Interested":
        return "bg-green-50 text-txtgreen";
      case "Applied":
        return "bg-blue-50 text-primarybtn";
      case "Follow-up Needed":
        return "bg-yellow-50 text-yellow-600";
      default:
        return "bg-gray-50 text-gray-600";
    }
  };

  return (
    <div className="py-10 bg-gray-100 min-h-screen">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
          <div className="text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Your Job Applications
            </h1>
            <p className="text-gray-500 text-sm">
              Track, manage, and refine your job applications effortlessly.
            </p>
          </div>

          {jobData?.length !== 0 && (
            <button
              // onClick={() => dispatch(setShowModal(true))}
              onClick={() => {
                // console.log(
                //   getRole,
                //   "free",
                //   jobData?.length <= 1,
                //   jobData?.length >= 3,
                //   getRole === "free",
                //   jobData?.length >= 3,
                //   "check condition"
                // );
                if (getRole === "free" && jobData?.length < 3) {
                  dispatch(setShowModal(true)); // Show application kit modal
                } else {
                  setUpgradeModalOpen(true); // Show Upgrade Modal
                }
              }}
              className="flex items-center px-4 py-2 bg-primarybtn text-white text-sm rounded-full hover:bg-primarybtn/90 transition-colors whitespace-nowrap"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Create New Job Application
            </button>
          )}
        </div>

        {/* Applications Table */}
        {jobIsLoading ? (
          <LoadingSkeleton /> // ✅ Show Skeleton when loading
        ) : jobError ? (
          <div className="text-red-600 text-center py-4">{jobError}</div> // ✅ Show Error if API fails
        ) : jobData?.length === 0 ? (
          // ✅ No Application Kits Found Screen
          <div className="flex flex-col items-center justify-center min-h-[40vh] bg-gray-100">
            {/* Document Icon */}
            <DocumentTextIcon className="w-16 h-16 text-gray-500" />

            {/* Main Heading */}
            <h2 className="text-gray-600 text-2xl font-semibold mt-4">
              No application kits found
            </h2>

            {/* Subtext with italic styling */}
            <p className="text-gray-500 text-lg italic mt-2">
              Let's create one!
            </p>

            {/* Create Button */}
            <button
              onClick={() => dispatch(setShowModal(true))}
              className="mt-6 px-6 py-3 flex items-center bg-primarybtn text-white rounded-full text-lg font-medium shadow-lg hover:bg-primarybtn transition-all"
            >
              Create Application Kit
              <span className="ml-2">→</span>
            </button>
          </div>
        ) : (
          <div className="bg-white shadow-lg rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      Job
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      Resume
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      Cover Letter
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      Application Kit
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {jobData?.map((application, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(
                            "Interested"
                          )}`}
                        >
                          Interested
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-semibold text-gray-900">
                          {application.appliedjobtitle}
                        </div>
                        {/* <div className="text-sm text-gray-500">
                          {app.company}
                        </div> */}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          className="px-4 py-1.5 text-sm text-gray-700 border rounded-full hover:bg-gray-50"
                          onClick={() => handleOpenResume(application)}
                        >
                          Preview
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleOpenCoverLetter(application)}
                          className="px-4 py-1.5 text-sm text-gray-700 border rounded-full hover:bg-gray-50"
                        >
                          Open
                        </button>
                      </td>

                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleViewApplication(application)}
                          className="flex items-center px-4 py-1.5 text-sm bg-primarybtn text-white rounded-full hover:bg-primarybtn/90"
                        >
                          <EyeIcon className="h-4 w-4 mr-2" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      {console.log(userProfileInfo, "user profile info")}
      {/* Render onboarding modals for new users */}
      {isNewUser &&
        jobData?.length == 0 &&
        !jobIsLoading &&
        renderOnboardingModal()}

      {/* Cover Letter Modal */}
      <CoverLetterModal
        isOpen={showCoverLetter}
        onClose={() => setShowCoverLetter(false)}
        selectedCV={selectedCV}
      />

      {/* Resume Upload Modal */}
      <ResumeUploadModal
        isOpen={showModal}
        onClose={() => dispatch(setShowModal(false))}
      />

      {/* Application Kit Modal */}
      <ApplicationKitModal
        isOpen={openView}
        loadingType={loadingType}
        onClose={() => {
          setOpenView(false);
          setLoadingType("");
        }}
      />

      {/* Upgrade Modal */}
      <Transition.Root show={upgradeModalOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => setUpgradeModalOpen(false)}
        >
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50" />
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Dialog.Panel className="bg-white w-full max-w-md p-6 rounded-lg shadow-xl">
              <h2 className="text-xl font-bold text-gray-900">
                Upgrade Required
              </h2>
              <p className="text-gray-600 mt-2">
                You have reached the **limit of 3 application kits** as a free
                user. Upgrade to **create unlimited application kits** and
                unlock premium features!
              </p>

              <div className="flex justify-end mt-4 space-x-2">
                <button
                  onClick={() => setUpgradeModalOpen(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg"
                >
                  Close
                </button>
                {/* <button
                  onClick={() => alert("Redirecting to upgrade page...")} // Replace with actual upgrade action
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Upgrade Now
                </button> */}
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      </Transition.Root>
    </div>
  );
}

export default Applications;
