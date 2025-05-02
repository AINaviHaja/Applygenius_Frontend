import { useState, Fragment, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, Transition } from "@headlessui/react";
import {
  PlusIcon,
  EyeIcon,
  XMarkIcon,
  DocumentIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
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
  setSelectedApplicationKit,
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
import { message, Progress } from "antd";
import Button from "../components/ui/Button";
import Navbar from "../components/Navbar";
import checkPerformAction from "../components/checkPerformAction";
import {
  setShowPricing,
  setSubscriptionDetails,
} from "../store/slices/subscriptionSlice";
import { LockClosedIcon } from "@heroicons/react/24/solid";
import { setPlanDetails } from "../store/slices/landingSlice";
import {
  setAnalyzedData,
  setShowAnalyzeScreenModal,
  setShowFullScreenModal,
  updateExtractedDetails,
} from "../store/slices/resumeSlice";
import CVAnalyzeModal from "../components/CVAnalyzeModal";
import SuggestionsPanel from "../components/KitDetails/SuggestionPanel";
import { X } from "lucide-react";

function Applications() {
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedCV, setSelectedCV] = useState(null);
  const [openView, setOpenView] = useState(false);
  const [showCoverLetter, setShowCoverLetter] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [originalFile, setOriginalFile] = useState("");
  const [userInfo, setUserInfo] = useState("");
  const dispatch = useDispatch();
  const [loadingType, setLoadingType] = useState("");
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [openReport, setOpenReport] = useState(false);
  const [reportData, setReportData] = useState(null);
  const userid = Cookies.get("userid");
  const getRole = Cookies.get("role");
  const {
    showModal,
    jobData,
    jobIsLoading,
    jobError,
    isNewUser,
    onboardingComplete,
    userProfileInfo,
    planDetails,
    subscriptionDetails,
    selectedApplicationKit,
  } = useSelector((state) => ({
    ...state.applicationKit,
    ...state.auth,
    ...state.landing,
    ...state.subscription,
  }));
  const { showFullScreenModal, showAnalyzeScreenModal } = useSelector(
    (state) => state.resume
  );
  useEffect(() => {
    console.log("useeffect called Applications.jsx");

    if (isNewUser && !onboardingComplete && onboardingStep !== 1) {
      setOnboardingStep(1);
    }
  }, [isNewUser, onboardingComplete]);

  const getJobApplicationData = () => {
    // dispatch(setJobData([]));

    if (jobData?.length == 0 || jobData == null) {
      dispatch(setJobLoading(true));
      let data = JSON.stringify({
        userid: userid,
      });

      getAxios("get-appkit", "post", data, false)
        .then((res) => {
          if (res?.length > 0 && Object.keys(res[0]).length > 0) {
            const reversedRes = [...res].reverse(); // ✅ make a shallow copy and reverse
            dispatch(setJobData(reversedRes)); // ✅ dispatch reversed data
            dispatch(setJobLoading(false));
          } else {
            dispatch(setJobLoading(false));
          }
        })
        .catch((e) => {
          dispatch(setJobLoading(false));
          dispatch(setJobError(e?.message || "Something went wrong"));
          message.error("Error on getting application kit data");
        });
    }
  };

  console.log(jobData, "check job data");
  useEffect(() => {
    getJobApplicationData();
  }, [jobData]);

  const handleViewApplication = (application) => {
    console.log(application, "check application data");
    if (application?.is_tailored == undefined || application?.is_tailored) {
      dispatch(setSelectedApplicationKit(application));
      dispatch(setData(null));
      dispatch(setLoading(true));
      setLoadingType("view");
      const data = {
        application_kit_id: application._id,
      };
      // setOpenView(true);
      getAxios("cvdata", "post", data, false)
        .then((res) => {
          dispatch(setShowFullScreenModal(true));
          let parsedData =
            typeof res?.[0] == "string" ? JSON.parse(res?.[0]) : res?.[0];
          // Clone parsedData before modifying
          const skillsFormat = (data) => {
            return (
              Array.isArray(data) &&
              data.every((item) => typeof item === "string")
            );
          };
          console.log(parsedData, "parsed data");
          let modifiedData = {
            ...parsedData,
            skills:
              typeof res?.[0] == "string"
                ? parsedData.skills.map((skill1) => ({ skill: skill1 }))
                : skillsFormat(parsedData?.skills)
                ? parsedData?.skills?.map((s) => ({
                    name: s,
                    proficiency: "1",
                  }))
                : res?.[0]?.skills,
            awardsandAcknowledgements: parsedData.awardsandAcknowledgements.map(
              (x) => ({ achievements: x })
            ),
            address: parsedData?.location?.address,
            experience: parsedData.experience?.map((x) => ({
              from: x.from,
              companyName: x.companyName,
              to: x.to,
              position: x.position,
              keyAchievements: x.keyAchievements || x.responsibilities,
            })),
            appliedJobTitle:
              parsedData?.appliedJobTitle ||
              selectedApplicationKit?.appliedjobtitle,
          };
          dispatch(updateExtractedDetails(modifiedData));
          console.log(res?.[0], "check resume data");
          dispatch(
            setData({
              coverLetter: application?.coverLetter,
              templates: res?.[0],
              followUp: application?.followUp,
              application_kit_id: application._id,
              appliedjobtitle: application.appliedjobtitle,
            })
          );
        })
        .catch((e) => {
          dispatch(setLoading(false));
          dispatch(setError(e?.message || "Something went wrong"));
          dispatch(setData(null));
          message.error("Error on getting application kit data");
        });
    } else {
      dispatch(setShowAnalyzeScreenModal(true));
      dispatch(setAnalyzedData(application));
    }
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

  const renderOnboardingModal = () => {
    if (!isNewUser || onboardingComplete) return null;

    switch (onboardingStep) {
      case 1:
        return (
          <UploadScreen
            isModal={true}
            onNext={handleNextStep}
            originalFile={originalFile}
            setOriginalFile={setOriginalFile}
            linkedinUrl={linkedinUrl}
            setLinkedinUrl={setLinkedinUrl}
          />
        );
      case 2:
        return (
          <JobProfileScreen
            isModal={true}
            onNext={handleNextStep}
            originalFile={originalFile}
            setOriginalFile={setOriginalFile}
            userInfo={userInfo}
            setUserInfo={setUserInfo}
          />
        );
      case 3:
        return (
          <CreateApplicationKit
            isModal={true}
            onComplete={handleCompleteOnboarding}
            originalFile={originalFile}
            setOriginalFile={setOriginalFile}
            userInfo={userInfo}
            setUserInfo={setUserInfo}
            linkedinUrl={linkedinUrl}
            setLinkedinUrl={setLinkedinUrl}
          />
        );
      default:
        return null;
    }
  };

  // const handleOpenResume = async (application) => {
  //   try {
  //     const data = { application_kit_id: application._id };
  //     const response = await getAxios("cvdata", "post", data, false);

  //     if (!response || response.length === 0) {
  //       message.warning("No resume data found!");
  //       return;
  //     }
  //     const resumeData = response?.[0];

  //     let processedHtml = await HtmlPreview(resumeData, userProfileInfo);

  //     if (!processedHtml) {
  //       message.warning("Failed to generate resume preview!");
  //       return;
  //     }

  //     const tempDiv = document.createElement("div");
  //     tempDiv.innerHTML = processedHtml;

  //     tempDiv.style.position = "absolute";
  //     tempDiv.style.left = "-9999px";
  //     tempDiv.style.width = "fit-content";

  //     document.body.appendChild(tempDiv);

  //     const canvas = await html2canvas(tempDiv, {
  //       scale: 3,
  //       useCORS: true,
  //       scrollX: 0,
  //       scrollY: 0,
  //       windowWidth: tempDiv.scrollWidth,
  //       windowHeight: tempDiv.scrollHeight,
  //     });

  //     document.body.removeChild(tempDiv);
  //     const imageUrl = canvas.toDataURL("image/png");

  //     const newTab = window.open("", "_blank");
  //     if (!newTab) {
  //       alert("Popup blocked! Please allow pop-ups.");
  //       return;
  //     }

  //     setTimeout(() => {
  //       newTab.document.write(`
  //         <html>
  //           <head>
  //             <title>${
  //               resumeData?.firstName + " " + resumeData?.lastName
  //             }</title>
  //             <style>
  //               body {
  //                 margin: 0;
  //                 display: flex;
  //                 justify-content: center;
  //                 align-items: center;
  //                 background: #f5f5f5;
  //               }
  //               .resume-container {
  //                 display: flex;
  //                 justify-content: center;
  //                 align-items: center;
  //                 width: 50vw;
  //                 height: auto;
  //                 padding: 20px;
  //                 background: white;
  //                 border-radius: 10px;
  //                 box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.2);
  //               }
  //               img {
  //                 width: 100%;
  //               }
  //             </style>
  //           </head>
  //           <body>
  //             <div class="resume-container">
  //               <img src="${imageUrl}" alt="Resume Preview">
  //             </div>
  //           </body>
  //         </html>
  //       `);
  //     }, 500);
  //   } catch (error) {
  //     console.error("Error loading resume:", error);
  //     message.error("Failed to load resume.");
  //   }
  // };

  const handleOpenResume = async (application) => {
    try {
      // Step 1: Open a new blank tab immediately to prevent pop-up blocking
      const newTab = window.open("", "_blank");
      if (!newTab) {
        alert("Popup blocked! Please allow pop-ups in your browser.");
        return;
      }

      // Step 2: Load a skeleton loader in the new tab
      newTab.document.write(`
        <html>
          <head>
            <title>Loading Resume...</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
                background-color: #f5f5f5;
                margin: 0;
              }
              .skeleton-container {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                background: white;
                padding: 20px;
                border-radius: 10px;
                box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.2);
                width: 60vw;
                height: 80vh;
              }
              .skeleton {
                background: linear-gradient(90deg, #ececec 25%, #f8f8f8 50%, #ececec 75%);
                background-size: 200% 100%;
                animation: skeleton-loading 1.5s infinite;
                border-radius: 5px;
              }
              @keyframes skeleton-loading {
                0% {
                  background-position: 100% 0;
                }
                100% {
                  background-position: -100% 0;
                }
              }
              .skeleton-title {
                width: 50%;
                height: 20px;
                margin-bottom: 10px;
              }
              .skeleton-line {
                width: 80%;
                height: 15px;
                margin-bottom: 10px;
              }
              .skeleton-image {
                width: 100%;
                height: 500px;
                border-radius: 8px;
              }
            </style>
          </head>
          <body>
            <div class="skeleton-container">
              <div class="skeleton skeleton-title"></div>
              <div class="skeleton skeleton-line"></div>
              <div class="skeleton skeleton-line"></div>
              <div class="skeleton skeleton-image"></div>
            </div>
          </body>
        </html>
      `);

      // Step 3: Fetch Resume Data
      const data = { application_kit_id: application._id };
      const response = await getAxios("cvdata", "post", data, false);

      if (!response || response.length === 0) {
        message.warning("No resume data found!");
        newTab.document.write("<p>Error: No resume data available.</p>");
        return;
      }
      const resumeData = response?.[0];

      // Step 4: Generate HTML from Resume Data
      let processedHtml = await HtmlPreview(
        resumeData,
        userProfileInfo,
        application?.appliedjobtitle
      );
      if (!processedHtml) {
        message.warning("Failed to generate resume preview!");
        newTab.document.write(
          "<p>Error: Failed to generate resume preview.</p>"
        );
        return;
      }

      // Step 5: Create a hidden div and render the resume inside it
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = processedHtml;
      tempDiv.style.position = "absolute";
      tempDiv.style.left = "-9999px";
      document.body.appendChild(tempDiv);

      // Step 6: Convert Processed HTML to Image using html2canvas
      const canvas = await html2canvas(tempDiv, {
        scale: 3, // Higher resolution
        useCORS: true, // Handle cross-origin images
        scrollX: 0,
        scrollY: 0,
        windowWidth: tempDiv.scrollWidth,
        windowHeight: tempDiv.scrollHeight,
      });

      document.body.removeChild(tempDiv);
      const imageUrl = canvas.toDataURL("image/png");

      // Step 7: Load Resume Image in New Tab
      newTab.document.open();
      newTab.document.write(`
        <html>
          <head>
            <title>Resume Preview</title>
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
      newTab.document.close();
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

  const hasFetchedSubscriptions = useRef(false);

  useEffect(() => {
    // if (userid && !hasFetchedSubscriptions.current) {
    // hasFetchedSubscriptions.current = true;

    if (Object.keys(planDetails)?.length === 0) {
      getAxios("getsubscription-v2", "get", false)
        .then((res) => dispatch(setPlanDetails(res)))
        .catch(console.log);
    }

    if (
      !subscriptionDetails ||
      Object.keys(subscriptionDetails)?.length === 0
    ) {
      getAxios("sub_user_details", "post", { userId: userid }, false)
        .then((res) => dispatch(setSubscriptionDetails(res?.[0])))
        .catch(console.log);
    }
    // }
  }, []);

  console.log(jobData, "check job data");
  const formattedSuggestions = Object.entries(
    reportData?.suggestions || {}
  ).map(([type, description]) => ({
    title:
      type === "summary"
        ? "Improve Summary"
        : type === "experience"
        ? "Showcase Experience"
        : type === "skills"
        ? "Highlight Skills"
        : type === "education"
        ? "Highlight Education"
        : "Suggestion",
    type,
    description,
  }));
  console.log(formattedSuggestions, "check formatted suggestions");
  return (
    <>
      <div className="pt-14 px-4 bg-gray-100 min-h-screen">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center sm:items-center mb-8 gap-4">
            <div className="text-left w-full">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Your Job Applications
              </h1>
              <p className="text-gray-500 text-sm">
                Track, manage, and refine your job applications effortlessly.
              </p>
            </div>
            {jobData?.length !== 0 && (
              <div className="flex sm:justify-end justify-center">
                <button
                  // onClick={() => {
                  //   if (getRole === "free" && jobData?.length < 3) {

                  //     dispatch(setShowModal(true));
                  //   } else {
                  //     setUpgradeModalOpen(true);
                  //   }
                  // }}
                  onClick={() => {
                    const canCreate = checkPerformAction(
                      planDetails,
                      subscriptionDetails,
                      "create",
                      jobData?.length || 0
                    );

                    if (canCreate) {
                      dispatch(setShowModal(true));
                    } else {
                      setUpgradeModalOpen(true);
                    }
                  }}
                  className="flex items-center px-6 py-3 sm:px-4 sm:py-2 bg-primarybtn text-white text-base sm:text-sm rounded-full sm:rounded-full hover:bg-primarybtn/90 transition-colors whitespace-nowrap"
                >
                  <PlusIcon className="h-6 w-6 sm:h-5 sm:w-5 mr-2" />
                  Create New Job Application
                </button>
              </div>
            )}
          </div>
          <hr className="border-t border-gray-200 my-4" />
          {jobIsLoading ? (
            <LoadingSkeleton />
          ) : jobError ? (
            <div className="text-red-600 text-center py-4">{jobError}</div>
          ) : jobData?.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[40vh] bg-gray-100">
              <DocumentTextIcon className="w-16 h-16 text-gray-500" />
              <h2 className="text-gray-600 text-2xl font-semibold mt-4">
                No application kits found
              </h2>
              <p className="text-gray-500 text-lg italic mt-2">
                Let's create one!
              </p>
              <button
                onClick={() => dispatch(setShowModal(true))}
                className="mt-6 px-6 py-3 flex items-center bg-primarybtn text-white rounded-full text-lg font-medium shadow-lg hover:bg-primarybtn transition-all"
              >
                Create Application Kit
                <span className="ml-2">→</span>
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-lg overflow-hidden mt-5">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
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
                        Analysis Report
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
                        </td>
                        <td className="px-6 py-4">
                          {application?.is_tailored === undefined ||
                          application?.is_tailored ? (
                            <button
                              className="px-4 py-1.5 text-sm text-gray-700 border rounded-full hover:bg-gray-50"
                              onClick={() => handleOpenResume(application)}
                            >
                              Preview
                            </button>
                          ) : (
                            <span
                              className="inline-block px-3 py-1 text-sm font-medium text-gray-400 bg-gray-100 rounded-full cursor-not-allowed"
                              title="Resume is analyzed but not tailored"
                            >
                              CV Analyzed
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {application?.is_tailored === undefined ||
                          application?.is_tailored ? (
                            <button
                              onClick={() => handleOpenCoverLetter(application)}
                              className="px-4 py-1.5 text-sm text-gray-700 border rounded-full hover:bg-gray-50 transition focus:outline-none focus:ring-2 focus:ring-primarybtn"
                              title="View the tailored cover letter"
                            >
                              Open
                            </button>
                          ) : (
                            <span
                              className="inline-block px-3 py-1 text-sm font-medium text-gray-400 bg-gray-100 rounded-full cursor-not-allowed"
                              title="Resume is analyzed but not tailored"
                            >
                              CV Analyzed
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {application?.analyze ? (
                            <button
                              onClick={() => {
                                setOpenReport(true);
                                setReportData(application);
                              }}
                              className="px-4 py-1.5 text-sm text-gray-700 border rounded-full hover:bg-gray-50 transition focus:outline-none focus:ring-2 focus:ring-primarybtn"
                              title="View the tailored cover letter"
                            >
                              View
                            </button>
                          ) : (
                            <span
                              className="inline-block px-3 py-1 text-sm font-medium text-gray-400 bg-gray-100 rounded-full cursor-not-allowed"
                              title="Resume is analyzed but not tailored"
                            >
                              N/A
                            </span>
                          )}
                          {/* <button
                            // onClick={() => handleViewAnalysis(application)}
                            className="px-4 py-1.5 text-sm text-gray-700 border rounded-full hover:bg-gray-50 transition focus:outline-none focus:ring-2 focus:ring-primarybtn"
                            title="View resume analysis and JD match insights"
                          >
                            View
                          </button> */}
                        </td>

                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleViewApplication(application)}
                            className="flex items-center px-4 py-1.5 text-sm bg-primarybtn text-white rounded-full hover:bg-primarybtn/90"
                          >
                            <EyeIcon className="h-4 w-4 mr-2" />
                            {application?.is_tailored == undefined ||
                            application?.is_tailored
                              ? "View"
                              : "Analyzed"}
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
      </div>
      {/* {console.log(
        isNewUser,
        jobData,
        !jobIsLoading,
        isNewUser && jobData?.length == 0 && jobData == null && !jobIsLoading,
        "test condition",
        isNewUser,
        jobData?.length == 0,
        jobData == null,
        !jobIsLoading,
        "check onboard"
      )} */}
      {console.log(jobData, "check job data")}
      {isNewUser &&
        (jobData?.length == 0 || jobData == null) &&
        !jobIsLoading &&
        renderOnboardingModal()}

      <CoverLetterModal
        isOpen={showCoverLetter}
        onClose={() => setShowCoverLetter(false)}
        selectedCV={selectedCV}
      />

      <ResumeUploadModal
        isOpen={showModal}
        onClose={() => dispatch(setShowModal(false))}
      />

      <ApplicationKitModal
        isOpen={openView}
        loadingType={loadingType}
        onClose={() => {
          setOpenView(false);
          setLoadingType("");
        }}
      />
      {showAnalyzeScreenModal && (
        <CVAnalyzeModal
        // onClose={handleClose}
        />
      )}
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
                You have reached the{" "}
                <strong>limit of 3 application kits</strong> as a free user.
                Upgrade to <strong>create unlimited application kits</strong>{" "}
                and unlock premium features!
              </p>

              <div className="flex justify-end mt-6 space-x-3">
                <button
                  onClick={() => setUpgradeModalOpen(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    // replace this with your upgrade flow (open pricing, navigate, etc.)
                    // window.scrollTo({
                    //   top: document.getElementById("pricing")?.offsetTop || 0,
                    //   behavior: "smooth",
                    // });
                    setUpgradeModalOpen(false);
                    dispatch(setShowPricing(true));
                  }}
                  className="flex px-4 py-2 bg-[#28A745] text-white rounded-lg hover:bg-[#28A745] transition"
                >
                  <LockClosedIcon className="h-5 w-5 mr-2 text-white" /> Upgrade
                  Now
                </button>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      </Transition.Root>
      <Transition.Root show={openReport} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => setOpenReport(false)}
        >
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50 transition-opacity" />

          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Dialog.Panel className="relative bg-white w-full max-w-4xl rounded-xl shadow-xl flex flex-col max-h-[90vh] transition-all">
              {/* Fixed Header */}
              <div className="sticky top-0 z-10 bg-white px-8 py-6 border-b border-gray-200 rounded-t-xl flex items-center justify-between">
                <Dialog.Title className="text-2xl font-bold text-gray-900">
                  CV Analysis Report
                </Dialog.Title>
                <button
                  type="button"
                  className="rounded-full p-2 text-gray-400 hover:text-gray-500 focus:outline-none transition-transform duration-300 hover:rotate-180"
                  onClick={() => setOpenReport(false)}
                >
                  <span className="sr-only">Close</span>
                  <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-8">
                <Dialog.Description as="div" className="space-y-8">
                  {/* ATS Score Section */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-bold text-gray-800">
                        ATS Score
                      </h2>
                      <p className="text-3xl font-bold text-gray-900">
                        {reportData?.atsScore || 0}%
                      </p>
                    </div>

                    <div className="mt-4">
                      <Progress
                        percent={reportData?.atsScore || 0}
                        strokeColor={
                          (reportData?.atsScore || 0) >= 75
                            ? "#22c55e"
                            : (reportData?.atsScore || 0) >= 50
                            ? "#facc15"
                            : "#ef4444"
                        }
                        showInfo={false}
                        strokeWidth={12}
                        trailColor="#e5e7eb"
                      />
                    </div>
                  </div>

                  {reportData?.missingKeywords?.length > 0 && (
                    <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-200">
                      <div className="flex items-center mb-4">
                        <div className="rounded-lg mr-3">
                          <ExclamationTriangleIcon className="h-6 w-6 text-amber-700" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">
                          Missing Keywords
                        </h3>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {reportData?.missingKeywords.map((keyword, index) => (
                          <div
                            key={index}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 border border-red-100"
                          >
                            {/* <TagIcon className="h-4 w-4 text-red-500" /> */}
                            <span className="text-sm font-medium text-red-700">
                              {keyword}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Suggestions */}
                  <div>
                    <SuggestionsPanel
                      suggestions={formattedSuggestions}
                      checkedList={[]}
                      setCheckedList={[]}
                      type="view"
                    />
                  </div>
                </Dialog.Description>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      </Transition.Root>
    </>
  );
}

export default Applications;
