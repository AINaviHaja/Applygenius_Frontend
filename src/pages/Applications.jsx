import { useState, Fragment, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, Transition } from "@headlessui/react";
import {
  PlusIcon,
  EyeIcon,
  XMarkIcon,
  DocumentIcon,
  DocumentTextIcon,
  DocumentMagnifyingGlassIcon,
  ArrowsUpDownIcon,
  ArrowDownTrayIcon,
  BuildingOfficeIcon,
  BuildingStorefrontIcon,
  BriefcaseIcon,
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
import {
  message,
  Progress,
  Spin,
  Dropdown,
  Menu,
  Button as Button1,
} from "antd";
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
import { Building2, ChevronDownIcon, ChevronUpIcon, X } from "lucide-react";
import ResumeDisplay from "../components/KitDetails/ResumeDisplay";
import ComparisonModal from "../components/KitDetails/ComparisonModal";
import { EllipsisVerticalIcon } from "@heroicons/react/24/outline";
import jsPDF from "jspdf";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import {
  FileSearchOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileTextOutlined,
  DownloadOutlined,
  SwapOutlined,
  EyeOutlined,
  BarChartOutlined,
} from "@ant-design/icons";
import "./customMenuStyle.css";
import moment from "moment";
import { motion } from "framer-motion";

function Applications() {
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedCV, setSelectedCV] = useState(null);
  const [openView, setOpenView] = useState(false);
  const [showCoverLetter, setShowCoverLetter] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [originalFile, setOriginalFile] = useState("");
  const [OriginalJDFile, setOriginalJDFile] = useState("");
  const [userInfo, setUserInfo] = useState("");
  const dispatch = useDispatch();
  const [loadingType, setLoadingType] = useState("");
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [openReport, setOpenReport] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [previewApplication, setPreviewApplication] = useState(null);
  const [showBeforeAfterModal, setShowBeforeAfterModal] = useState(false);
  const [beforeAfterData, setBeforeAfterData] = useState({
    before: null,
    after: null,
  });
  const [openMenuIndex, setOpenMenuIndex] = useState(null);
  const [downloadLoading, setDownloadLoading] = useState({
    isLoading: false,
    type: "",
    message: "",
  });
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });
  const [docxDownloading, setDocxDownloading] = useState(false);

  const userid = Cookies.get("userid");
  const getRole = Cookies.get("role");
  const menuRef = useRef(null);
  const [isExpanded, setIsExpanded] = useState(false);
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
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenuIndex(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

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

  // const getMenuItems = (application) => (
  //   <Menu style={{ minWidth: 240 }}>
  //     {/* Reports Section */}
  //     <Menu.ItemGroup
  //       key="reports"
  //       title={<span style={{ fontWeight: 600, color: "#555" }}>Reports</span>}
  //     >
  //       {application?.analyze && (
  //         <Menu.Item
  //           key="analysis"
  //           icon={<FileSearchOutlined />}
  //           onClick={() => {
  //             setOpenReport(true);
  //             setReportData(application);
  //           }}
  //         >
  //           CV Analysis
  //         </Menu.Item>
  //       )}
  //       <Menu.Item
  //         key="compare"
  //         icon={<SwapOutlined />}
  //         onClick={() => handleBeforeAfterPreview(application)}
  //         disabled={!application?.is_tailored}
  //       >
  //         CV Comparison
  //       </Menu.Item>
  //     </Menu.ItemGroup>

  //     <Menu.Divider />

  //     {/* Cover Letter Section */}
  //     <Menu.ItemGroup
  //       key="coverletter"
  //       title={
  //         <span style={{ fontWeight: 600, color: "#555" }}>Cover Letter</span>
  //       }
  //     >
  //       <Menu.Item
  //         key="coverPdf"
  //         icon={<FilePdfOutlined />}
  //         onClick={() => handleDownloadPDFCoverLetter(application)}
  //         disabled={!application?.is_tailored}
  //       >
  //         Download (PDF)
  //       </Menu.Item>
  //       <Menu.Item
  //         key="coverDocx"
  //         icon={<FileWordOutlined />}
  //         onClick={() => handleDownloadDocxCoverLetter(application)}
  //         disabled={!application?.is_tailored}
  //       >
  //         Download (DOCX)
  //       </Menu.Item>
  //     </Menu.ItemGroup>

  //     <Menu.Divider />

  //     {/* Resume Section */}
  //     <Menu.ItemGroup
  //       key="resume"
  //       title={<span style={{ fontWeight: 600, color: "#555" }}>Resume</span>}
  //     >
  //       <Menu.Item
  //         key="resumePdf"
  //         icon={<FilePdfOutlined />}
  //         onClick={() => getDataAndDownload(application, "pdf")}
  //         disabled={!application?.is_tailored}
  //       >
  //         Download (PDF)
  //       </Menu.Item>
  //       <Menu.Item
  //         key="resumeDocx"
  //         icon={<FileWordOutlined />}
  //         onClick={() => getDataAndDownload(application, "docx")}
  //         disabled={!application?.is_tailored}
  //       >
  //         Download (DOCX)
  //       </Menu.Item>
  //     </Menu.ItemGroup>
  //   </Menu>
  // );

  // const getMenuItems = (application) => (
  //   <Menu style={{ minWidth: 260, padding: "4px 0" }}>
  //     {/* Reports */}
  //     <Menu.ItemGroup
  //       key="reports"
  //       title={
  //         <span style={{ fontWeight: 600, fontSize: "13px", color: "#777" }}>
  //           Reports
  //         </span>
  //       }
  //     >
  //       {application?.analyze && (
  //         <Menu.Item
  //           key="analysis"
  //           icon={<FileSearchOutlined style={{ color: "#1677ff" }} />}
  //           onClick={() => {
  //             setOpenReport(true);
  //             setReportData(application);
  //           }}
  //         >
  //           CV Analysis
  //           {/* <div>
  //             <div className="font-medium text-sm">CV Analysis</div> */}
  //           {/* <div className="text-xs text-gray-500">
  //               View tailored recommendations
  //             </div> */}
  //           {/* </div> */}
  //         </Menu.Item>
  //       )}
  //       <Menu.Item
  //         key="compare"
  //         icon={<SwapOutlined style={{ color: "#13c2c2" }} />}
  //         onClick={() => handleBeforeAfterPreview(application)}
  //         disabled={!application?.is_tailored}
  //       >
  //         CV Comparison
  //         {/* <div>
  //           <div className="font-medium text-sm">CV Comparison</div> */}
  //         {/* <div className="text-xs text-gray-500">
  //             Compare original vs tailored
  //           </div> */}
  //         {/* </div> */}
  //       </Menu.Item>
  //     </Menu.ItemGroup>

  //     <Menu.Divider />

  //     {/* Cover Letter */}
  //     <Menu.ItemGroup
  //       key="coverletter"
  //       title={
  //         <span style={{ fontWeight: 600, fontSize: "13px", color: "#777" }}>
  //           Cover Letter
  //         </span>
  //       }
  //     >
  //       <Menu.Item
  //         key="coverPdf"
  //         icon={<FilePdfOutlined style={{ color: "#ff4d4f" }} />}
  //         onClick={() => handleDownloadPDFCoverLetter(application)}
  //         disabled={!application?.is_tailored}
  //       >
  //         Download (PDF)
  //       </Menu.Item>
  //       <Menu.Item
  //         key="coverDocx"
  //         icon={<FileWordOutlined style={{ color: "#2f54eb" }} />}
  //         onClick={() => handleDownloadDocxCoverLetter(application)}
  //         disabled={!application?.is_tailored}
  //       >
  //         Download (DOCX)
  //       </Menu.Item>
  //     </Menu.ItemGroup>

  //     <Menu.Divider />

  //     {/* Resume */}
  //     <Menu.ItemGroup
  //       key="resume"
  //       title={
  //         <span style={{ fontWeight: 600, fontSize: "13px", color: "#777" }}>
  //           Resume
  //         </span>
  //       }
  //     >
  //       <Menu.Item
  //         key="resumePdf"
  //         icon={<FilePdfOutlined style={{ color: "#ff4d4f" }} />}
  //         onClick={() => getDataAndDownload(application, "pdf")}
  //         disabled={!application?.is_tailored}
  //       >
  //         Download (PDF)
  //       </Menu.Item>
  //       <Menu.Item
  //         key="resumeDocx"
  //         icon={<FileWordOutlined style={{ color: "#2f54eb" }} />}
  //         onClick={() => getDataAndDownload(application, "docx")}
  //         disabled={!application?.is_tailored}
  //       >
  //         Download (DOCX)
  //       </Menu.Item>
  //     </Menu.ItemGroup>
  //   </Menu>
  // );

  const getMenuItems = (application) => (
    <Menu
      style={{
        minWidth: 260,
        padding: "4px 0",
        backgroundColor: "#f9fbff", // subtle background highlight
        borderRadius: 10,
        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
      }}
      className="custom-dropdown-menu"
    >
      {/* Reports */}
      <Menu.ItemGroup
        key="reports"
        title={
          <span style={{ fontWeight: 600, fontSize: "13px", color: "#777" }}>
            Reports
          </span>
        }
      >
        {/* {application?.analyze && ( */}
        <Menu.Item
          key="analysis"
          icon={<FileSearchOutlined style={{ color: "#1677ff" }} />}
          onClick={() => {
            setOpenReport(true);
            setReportData(application);
          }}
          className="highlight-on-hover"
          disabled={application?.analyze == undefined || !application?.analyze}
        >
          CV Analysis
        </Menu.Item>
        {/* )} */}
        <Menu.Item
          key="compare"
          icon={<SwapOutlined style={{ color: "#13c2c2" }} />}
          onClick={() => handleBeforeAfterPreview(application)}
          disabled={
            !application?.is_tailored && application?.is_tailored != undefined
          }
          className="highlight-on-hover"
        >
          CV Comparison
        </Menu.Item>
      </Menu.ItemGroup>

      <Menu.Divider />

      {/* Resume */}
      <Menu.ItemGroup
        key="resume"
        title={
          <span style={{ fontWeight: 600, fontSize: "13px", color: "#777" }}>
            Resume
          </span>
        }
      >
        <Menu.Item
          key="resumePdf"
          icon={<FilePdfOutlined style={{ color: "#ff4d4f" }} />}
          onClick={() => getDataAndDownload(application, "pdf")}
          disabled={
            !application?.is_tailored && application?.is_tailored != undefined
          }
          className="highlight-on-hover"
        >
          Download (PDF)
        </Menu.Item>
        <Menu.Item
          key="resumeDocx"
          icon={<FileWordOutlined style={{ color: "#2f54eb" }} />}
          onClick={() => getDataAndDownload(application, "docx")}
          disabled={
            (!application?.is_tailored &&
              application?.is_tailored != undefined) ||
            docxDownloading
          }
          className="highlight-on-hover "
        >
          Download (DOCX)
        </Menu.Item>
      </Menu.ItemGroup>
      <Menu.Divider />
      {/* Cover Letter */}
      <Menu.ItemGroup
        key="coverletter"
        title={
          <span style={{ fontWeight: 600, fontSize: "13px", color: "#777" }}>
            Cover Letter
          </span>
        }
      >
        <Menu.Item
          key="coverPdf"
          icon={<FilePdfOutlined style={{ color: "#ff4d4f" }} />}
          onClick={() => handleDownloadPDFCoverLetter(application)}
          disabled={
            !application?.is_tailored && application?.is_tailored != undefined
          }
          className="highlight-on-hover"
        >
          Download (PDF)
        </Menu.Item>
        <Menu.Item
          key="coverDocx"
          icon={<FileWordOutlined style={{ color: "#2f54eb" }} />}
          onClick={() => handleDownloadDocxCoverLetter(application)}
          disabled={
            !application?.is_tailored && application?.is_tailored != undefined
          }
          className="highlight-on-hover"
        >
          Download (DOCX)
        </Menu.Item>
      </Menu.ItemGroup>
    </Menu>
  );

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
          let finalizedCustomSection = [];

          let certificationsData = parsedData?.certifications?.length > 0 && {
            id: 1,
            title: "Certifications",
            items: parsedData?.certifications?.map((c) => ({
              name: c.title,
              location: c.institution,
              startDate: c?.from,
              endDate: c?.to,
              description: c?.description,
            })),
          };

          let achievementsData = parsedData?.achievements?.length > 0 && {
            id: 2,
            title: "Achievements",
            items: parsedData.achievements.map((a) => ({
              description: a,
              name: "",
              location: "",
              startDate: "",
              endDate: "",
            })),
          };

          const hasCertificationsSection =
            parsedData?.customSections?.some(
              (section) =>
                section?.title?.toLowerCase().trim() === "certifications"
            ) ?? false;

          const hasAchievementsSection =
            parsedData?.customSections?.some(
              (section) =>
                section?.title?.toLowerCase().trim() === "achievements"
            ) ?? false;

          if (parsedData?.customSections?.length > 0) {
            finalizedCustomSection = [...parsedData.customSections];

            if (certificationsData && !hasCertificationsSection) {
              finalizedCustomSection.push(certificationsData);
            }
            if (achievementsData && !hasAchievementsSection) {
              finalizedCustomSection.unshift(achievementsData); // put achievements first
            }
          } else {
            if (achievementsData) finalizedCustomSection.push(achievementsData);
            if (certificationsData)
              finalizedCustomSection.push(certificationsData);
          }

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
            customSections: finalizedCustomSection,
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

  const handleCompleteOnboarding = (direction) => {
    if (direction === "back") {
      console.log;
      setOnboardingStep(2); // ⬅️ Back to JobProfileScreen
    } else {
      dispatch(setOnboardingComplete(true));
      setOnboardingStep(0); // End modal flow
      setOpenView(true);
    }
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
            OriginalJDFile={OriginalJDFile}
            setOriginalJDFile={setOriginalJDFile}
          />
        );
      default:
        return null;
    }
  };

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

      console.log(processedHtml, "check processed html");
      if (!processedHtml) {
        message.warning("Failed to generate resume preview!");
        newTab.document.write(
          "<p>Error: Failed to generate resume preview.</p>"
        );
        return;
      }

      // Step 4.5: Remove ALL height-related styles aggressively to prevent cutoff
      processedHtml = processedHtml;

      // Step 5: Load Resume HTML directly in New Tab with proper styling
      newTab.document.open();
      newTab.document.write(`
        <html>
          <head>
            <title>Resume Preview</title>
            <style>
              * {
                box-sizing: border-box;
              }
              html, body {
                margin: 0;
                padding: 0;
                height: auto !important;
                min-height: 100vh !important;
                max-height: none !important;
                overflow: visible !important;
              }
              body {
                padding: 20px;
                display: flex;
                justify-content: center;
                background: #f5f5f5;
                font-family: Arial, sans-serif;
              }
              .resume-container {
                width: 100%;
                max-width: 800px;
                
                
                
               
                height: auto !important;
                min-height: auto !important;
                max-height: none !important;
                overflow: visible !important;
              }
              /* Override any height restrictions from template */
              .resume-container *,
              .resume-container table,
              .resume-container tbody,
              .resume-container tr,
              .resume-container td,
              .resume-container div {
                height: auto !important;
                min-height: 0 !important;
                max-height: none !important;
                overflow: visible !important;
              }
              /* Remove gaps from empty table cells */
              .resume-container td:empty,
              .resume-container tr:empty {
                display: none !important;
              }
              /* Collapse empty paragraphs and divs */
              .resume-container p:empty,
              .resume-container div:empty:not([class*="line"]):not([class*="separator"]) {
                display: none !important;
                margin: 0 !important;
                padding: 0 !important;
              }
              /* Ensure proper spacing */
              .resume-container table {
                border-collapse: collapse !important;
                border-spacing: 0 !important;
              }
              @media print {
                body {
                  background: white;
                  padding: 0;
                }
                .resume-container {
                  box-shadow: none;
                  padding: 0;
                  max-width: 100%;
                }
              }
            </style>
          </head>
          <body>
            <div class="resume-container" id="resume-content">
              ${processedHtml}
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

  const generateDocxCoverLetter = async (application) => {
    try {
      const templateName = "CoverLetter";
      const response = await fetch(`/templates/${templateName}.docx`);

      if (!response.ok) throw new Error("Failed to load DOCX template.");

      const firstName =
        application?.Cv_data?.firstName ||
        userProfileInfo?.profile?.firstName ||
        "Jane";
      const lastName =
        application?.Cv_data?.lastName ||
        userProfileInfo?.profile?.lastName ||
        "Doe";
      const fullName = `${firstName} ${lastName}`;

      const phone =
        application?.Cv_data?.phoneNumber ||
        userProfileInfo?.profile?.phoneNumber ||
        "07483 927 XXX";

      const email =
        application?.Cv_data?.email ||
        userProfileInfo?.profile?.email ||
        "jane.doe@example.com";

      let coverContent = "";

      if (Array.isArray(application?.coverLetter)) {
        coverContent = application.coverLetter.join("\n\n");
      } else {
        coverContent = application?.coverLetter || "";
      }

      // Append space before closing
      // coverContent += `\n\nBest regards,\n${fullName}`;

      const updatedCoverLetter = {
        name: fullName,
        phoneNumber: phone,
        email: email,
        coverLetter: coverContent,
      };

      const templateBlob = await response.blob();
      const arrayBuffer = await templateBlob.arrayBuffer();

      const zip = new PizZip(arrayBuffer);
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });

      doc.setData(updatedCoverLetter);
      doc.render();

      const docxBlob = new Blob(
        [doc.getZip().generate({ type: "arraybuffer" })],
        {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        }
      );

      return docxBlob;
    } catch (error) {
      console.error("Error generating DOCX:", error);
      throw error;
    } finally {
      setDownloadLoading({
        isLoading: false,
        type: "",
        message: "",
      });
    }
  };

  const handleDownloadDocxCoverLetter = async (application) => {
    try {
      // setDownloadLoading({
      //   isLoading: true,
      //   type: "coverLetterDOCX",
      //   message: "Preparing cover letter DOCX...",
      // });

      const docxBlob = await generateDocxCoverLetter(application);
      // Create download link and trigger download
      const url = URL.createObjectURL(docxBlob);
      const a = document.createElement("a");

      const firstName =
        application?.Cv_data?.firstName ||
        userProfileInfo?.profile?.firstName ||
        "Cover";
      const lastName =
        application?.Cv_data?.lastName ||
        userProfileInfo?.profile?.lastNam ||
        "Letter";
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const safeFirst = firstName?.replace(/\s+/g, "_");
      const safeLast = lastName?.replace(/\s+/g, "_");
      const company = application?.company + "_" || "Esteemed Organization_";
      const filename = `${company}${safeFirst}_${safeLast}_Coverletter_${timestamp}.docx`;

      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url); // cleanup

      // message.success("Cover letter DOCX downloaded successfully");
    } catch (error) {
      console.error("Error generating DOCX:", error);
      message.error("Failed to download cover letter DOCX");
    } finally {
      setDownloadLoading({
        isLoading: false,
        type: "",
        message: "",
      });
    }
  };

  const handleDownloadPDFCoverLetter = async (application) => {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const doc = new jsPDF("p", "mm", "a4"); // A4 portrait

      const marginLeft = 10;
      const marginTop = 20;
      const maxWidth = 190;
      const lineHeight = 8;
      let cursorY = marginTop;

      // Use Arial equivalent (helvetica)
      const firstName =
        application?.Cv_data?.firstName ||
        userProfileInfo?.profile?.firstName ||
        "";
      const lastName =
        application?.Cv_data?.lastName ||
        userProfileInfo?.profile?.lastName ||
        "";

      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text(`${firstName} ${lastName}`, marginLeft, cursorY);
      cursorY += 10;

      // Contact Info
      doc.setFont("helvetica", "normal");
      doc.setFontSize(12);
      const phone = application?.Cv_data?.phoneNumber || "";
      const email = application?.Cv_data?.email || selectedCV?.email || "";
      doc.text(`${phone}  •   ${email}`, marginLeft, cursorY);
      cursorY += 10;

      // Separator
      doc.setDrawColor(150, 150, 150);
      doc.line(marginLeft, cursorY, 200, cursorY);
      cursorY += 10;

      // Cover Letter Paragraphs
      const paragraphs = application?.coverLetter || [];
      paragraphs.forEach((paragraph, index) => {
        const cleanText = paragraph.replace(/<\/?[^>]+(>|$)/g, "");
        const splitText = doc.splitTextToSize(cleanText, maxWidth);

        if (cursorY + splitText.length * lineHeight > 280) {
          doc.addPage();
          cursorY = marginTop;
        }

        doc.text(splitText, marginLeft, cursorY);
        cursorY += splitText.length * lineHeight + 4; // extra space between paragraphs
      });

      // Final space before "Best regards"
      if (cursorY + 16 > 280) {
        doc.addPage();
        cursorY = marginTop;
      } else {
        cursorY += 8; // space before closing
      }

      // doc.text("Best regards,", marginLeft, cursorY);
      // cursorY += 8;
      // doc.text(`${firstName} ${lastName}`, marginLeft, cursorY);

      // File Name
      const companyName =
        (application?.company || "Esteemed Organization") + "_";
      const fileName = `${companyName}${firstName} ${lastName}_cover_letter_${timestamp}.pdf`;

      doc.save(fileName);
    } catch (error) {
      console.error("Error generating PDF:", error);
      message.error("Failed to download cover letter PDF");
    } finally {
      setDownloadLoading({
        isLoading: false,
        type: "",
        message: "",
      });
    }
  };

  const getDataAndDownload = async (application, type) => {
    try {
      setDownloadLoading({
        isLoading: true,
        type: type === "pdf" ? "resumePDF" : "resumeDOCX",
        message: `Preparing resume ${type.toUpperCase()}...`,
      });

      const data = {
        application_kit_id: application._id,
      };
      const res = await getAxios("cvdata", "post", data, false);

      let parsedData =
        typeof res?.[0] == "string" ? JSON.parse(res?.[0]) : res?.[0];
      // Clone parsedData before modifying
      const skillsFormat = (data) => {
        return (
          Array.isArray(data) && data.every((item) => typeof item === "string")
        );
      };
      let finalizedCustomSection = [];

      let certificationsData = parsedData?.certifications?.length > 0 && {
        id: 1,
        title: "Certifications",
        items: parsedData?.certifications?.map((c) => ({
          name: c.title,
          location: c.institution,
          startDate: c?.from,
          endDate: c?.to,
          description: c?.description,
        })),
      };

      let achievementsData = parsedData?.achievements?.length > 0 && {
        id: 2,
        title: "Achievements",
        items: parsedData.achievements.map((a) => ({
          description: a,
          name: "",
          location: "",
          startDate: "",
          endDate: "",
        })),
      };

      const hasCertificationsSection =
        parsedData?.customSections?.some(
          (section) => section?.title?.toLowerCase().trim() === "certifications"
        ) ?? false;

      const hasAchievementsSection =
        parsedData?.customSections?.some(
          (section) => section?.title?.toLowerCase().trim() === "achievements"
        ) ?? false;

      if (parsedData?.customSections?.length > 0) {
        finalizedCustomSection = [...parsedData.customSections];

        if (certificationsData && !hasCertificationsSection) {
          finalizedCustomSection.push(certificationsData);
        }
        if (achievementsData && !hasAchievementsSection) {
          finalizedCustomSection.unshift(achievementsData); // put achievements first
        }
      } else {
        if (achievementsData) finalizedCustomSection.push(achievementsData);
        if (certificationsData) finalizedCustomSection.push(certificationsData);
      }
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
          keyAchievements: x.keyAchievements,
        })),
        appliedJobTitle:
          parsedData?.appliedJobTitle ||
          selectedApplicationKit?.appliedjobtitle,
        customSections: finalizedCustomSection,
      };

      if (type === "pdf") {
        await handleDownloadPDF(modifiedData, application?.company);
      } else {
        await generateandDownloadDocx(modifiedData, application?.company);
      }

      // message.success(`Resume ${type.toUpperCase()} downloaded successfully`);
    } catch (error) {
      console.error(`Error downloading resume ${type}:`, error);
      dispatch(setError(error?.message || "Something went wrong"));
      message.error(`Failed to download resume ${type.toUpperCase()}`);
    } finally {
      setDownloadLoading({
        isLoading: false,
        type: "",
        message: "",
      });
    }
  };

  const handleDownloadPDF = async (resumeData, companyName) => {
    try {
      const updatedResumeData = {
        ...resumeData,
        firstName:
          resumeData?.firstName || userProfileInfo?.profile?.firstName || "",
        lastName:
          resumeData?.lastName || userProfileInfo?.profile?.lastName || "",
        phoneNumber:
          resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber,
        location: resumeData?.location || {
          address: "",
          city: userProfileInfo?.profile?.location?.split(",")?.[0] || "",
          country: userProfileInfo?.profile?.location?.split(",")?.[1] || "",
          postcode: "",
        },
        linkedinProfile:
          resumeData?.linkedinProfile ||
          userProfileInfo?.profile?.linkedinProfile ||
          "",
      };

      const blobData = await getAxios(
        "pdfconversion",
        "post",
        updatedResumeData,
        false,
        true
      );

      const url = window.URL.createObjectURL(new Blob([blobData]));
      const a = document.createElement("a");
      a.href = url;
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const safeFirst = resumeData.firstName?.replace(/\s+/g, "_") || "User";
      const safeLast = resumeData.lastName?.replace(/\s+/g, "_") || "Resume";
      const company = companyName || "Esteemed Organization_";
      let filename = `${company}${safeFirst}_${safeLast}_Resume_${timestamp}.pdf`;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (error) {
      console.error("File Download Error:", error);
      throw error;
    }
  };

  const generateDocx = async (resumeData) => {
    const normalizeSkills = (input) => {
      if (!Array.isArray(input)) return [];

      // Check if the input is in array of strings format
      const isArrayOfStrings = input.every((item) => typeof item === "string");

      // Convert to [{ name: "skill1" }, ...]
      if (isArrayOfStrings) {
        return input.map((name) => ({ name }));
      }

      // Already in object format: remove other keys, keep only `name`
      return input.map((item) => ({
        name: item?.name || "",
      }));
    };
    try {
      const getInitials = (firstName, lastName) => {
        const firstInitial = firstName?.charAt(0)?.toUpperCase() || "";
        const lastInitial = lastName?.charAt(0)?.toUpperCase() || "";
        return firstInitial + lastInitial;
      };

      const updatedResumeData = {
        ...resumeData,
        firstName:
          resumeData?.firstName || userProfileInfo?.profile?.firstName || "",
        lastName:
          resumeData?.lastName || userProfileInfo?.profile?.lastName || "",
        phoneNumber:
          resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber,
        // location: resumeData?.location || {
        //   address: "",
        //   city: userProfileInfo?.profile?.location?.split(",")?.[0] || "",
        //   country: userProfileInfo?.profile?.location?.split(",")?.[1] || "",
        //   postcode: "",
        // },
        linkedinProfile:
          resumeData?.linkedinProfile ||
          userProfileInfo?.profile?.linkedinProfile ||
          "",
        skills: normalizeSkills(resumeData?.skills),
        init: getInitials(
          resumeData?.firstName || userProfileInfo?.profile?.firstName || "",
          resumeData?.lastName || userProfileInfo?.profile?.lastName || ""
        ),
        location:
          resumeData?.location?.city +
            (resumeData?.location?.city &&
              resumeData?.location?.country &&
              ", ") +
            resumeData?.location?.country || userProfileInfo?.profile?.location,
        experience: resumeData.experience?.map((x) => ({
          from: x.from,
          companyName: x.companyName,
          to: x.to,
          position: x.position,
          keyAchievements: x.keyAchievements?.map((x) => ({
            keyAchievements: x,
          })),

          // typeof x.keyAchievements == "string"
          //   ? x.keyAchievements
          //   : x.keyAchievements?.join(""),
        })),
      };
      console.log(
        updatedResumeData,
        "updated resume data",
        Object.keys(resumeData?.skills),
        normalizeSkills(resumeData?.skills)
      );
      const templateName = resumeData?.templatename || "Harvard";
      const response = await fetch(`/templates/${templateName}.docx`);
      if (!response.ok) throw new Error("Failed to load DOCX template.");

      const templateBlob = await response.blob();
      const arrayBuffer = await templateBlob.arrayBuffer();

      const zip = new PizZip(arrayBuffer);
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });
      await doc.resolveData(updatedResumeData);
      doc.render();

      const docxBlob = new Blob(
        [doc.getZip().generate({ type: "arraybuffer" })],
        {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        }
      );
      return docxBlob;
    } catch (error) {
      console.error("Error generating DOCX:", error);
      throw error;
    }
  };

  const generateandDownloadDocx = async (resumeData, companyName) => {
    setDocxDownloading(true);
    try {
      const blobData = await getAxios(
        "docconversion",
        "post",
        resumeData,
        false,
        true
      );
      const blob = new Blob([blobData], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      const firstName = resumeData?.firstName || "User";
      const lastName = resumeData?.lastName || "Resume";
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const safeFirst = firstName?.replace(/\s+/g, "_") || "User";
      const safeLast = lastName?.replace(/\s+/g, "_") || "Resume";
      const company = companyName || "Esteemed Organization_";
      const filename = `${company}${safeFirst}_${safeLast}_Resume_${timestamp}.docx`;
      link.download = filename; // 👈 Default file name
      document.body.appendChild(link);
      link.click();
      link.remove();
      message.success("DOCX downloaded successfully");
    } catch (error) {
      console.error("Error generating DOCX:", error);

      message.error("Failed to download DOCX");
      setDocxDownloading(false);
    } finally {
      setDocxDownloading(false);
    }

    //   const docxBlob = await generateDocx(resumeData);
    //   // Create download link and trigger download
    //   const url = URL.createObjectURL(docxBlob);
    //   const a = document.createElement("a");

    //   const firstName = resumeData?.firstName || "User";
    //   const lastName = resumeData?.lastName || "Resume";
    //   const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    //   const safeFirst = firstName?.replace(/\s+/g, "_") || "User";
    //   const safeLast = lastName?.replace(/\s+/g, "_") || "Resume";
    //   const company = companyName || "Esteemed Organization_";
    //   const filename = `${company}${safeFirst}_${safeLast}_Resume_${timestamp}.docx`;

    //   a.href = url;
    //   a.download = filename;
    //   document.body.appendChild(a);
    //   a.click();
    //   document.body.removeChild(a);
    //   URL.revokeObjectURL(url); // cleanup
    // } catch (error) {
    //   console.error("Error generating DOCX:", error);
    //   throw error;
    // }
  };

  const handleBeforeAfterPreview = async (application) => {
    console.log(application?.Cv_data, "application data 453", application);
    try {
      const data = {
        application_kit_id: application._id,
      };
      // setOpenView(true);
      // getAxios("cvdata", "post", data, false)
      //   .then((res) => {
      //     let parsedData =
      //       typeof res?.[0] == "string" ? JSON.parse(res?.[0]) : res?.[0];
      //     // Clone parsedData before modifying
      //     const skillsFormat = (data) => {
      //       return (
      //         Array.isArray(data) &&
      //         data.every((item) => typeof item === "string")
      //       );
      //     };
      //     console.log(parsedData, "parsed data");
      //     let modifiedData = {
      //       ...parsedData,
      //       skills:
      //         typeof res?.[0] == "string"
      //           ? parsedData.skills.map((skill1) => ({ skill: skill1 }))
      //           : skillsFormat(parsedData?.skills)
      //           ? parsedData?.skills?.map((s) => ({
      //               name: s,
      //               proficiency: "1",
      //             }))
      //           : res?.[0]?.skills,
      //       awardsandAcknowledgements: parsedData.awardsandAcknowledgements.map(
      //         (x) => ({ achievements: x })
      //       ),
      //       address: parsedData?.location?.address,
      //       experience: parsedData.experience?.map((x) => ({
      //         from: x.from,
      //         companyName: x.companyName,
      //         to: x.to,
      //         position: x.position,
      //         keyAchievements: x.keyAchievements,
      //       })),
      //       appliedJobTitle:
      //         parsedData?.appliedJobTitle ||
      //         selectedApplicationKit?.appliedjobtitle,
      //     };
      //     dispatch(updateExtractedDetails(modifiedData));
      //     dispatch(
      //       setData({
      //         coverLetter: application?.coverLetter,
      //         templates: res?.[0],
      //         followUp: application?.followUp,
      //         application_kit_id: application._id,
      //         appliedjobtitle: application.appliedjobtitle,
      //       })
      //     );
      //     setShowBeforeAfterModal(true);
      //   })
      //   .catch((e) => {
      //     dispatch(setError(e?.message || "Something went wrong"));
      //     dispatch(setData(null));
      //     message.error("Error on getting application kit data");
      //     setShowBeforeAfterModal(false);
      //     // let existingData = {
      //     //   application?.
      //     // }
      //   });
      const location = userProfileInfo?.profile?.location;
      const skillsFormat = (data) => {
        return (
          Array.isArray(data) && data.every((item) => typeof item === "string")
        );
      };
      let updatedData = {
        ...application?.Cv_data,
        appliedJobTitle:
          application?.Cv_data?.appliedJobTitle || application?.appliedjobtitle,
        currentposition: application?.Cv_data?.jobTitle,
        firstName:
          application?.Cv_data?.firstName ||
          userProfileInfo?.profile?.firstName ||
          "",
        lastName:
          application?.Cv_data?.lastName ||
          userProfileInfo?.profile?.lastName ||
          "",
        phoneNumber:
          application?.Cv_data?.phoneNumber ||
          userProfileInfo?.profile?.phoneNumber ||
          "",
        customSections: application?.Cv_data?.customSections ?? [],
        location: {
          address: application?.Cv_data?.location?.address,
          city:
            application?.Cv_data?.location?.city || typeof location === "string"
              ? location.split(",")?.[0]
              : "" || "",
          country:
            application?.Cv_data?.location?.country ||
            typeof location === "string"
              ? location.split(",")?.[1]
              : "" || "",
          postcode: application?.Cv_data?.location?.postcode,
        },
        linkedinProfile:
          application?.Cv_data?.linkedinProfile ||
          userProfileInfo?.profile?.linkedinProfile ||
          "",
        templatename: application?.Cv_data?.templatename || "",
        // skills:
        //   typeof data.templates == "string"
        //     ? parsedData.skills.map((skill1) => ({ skill: skill1 }))
        //     : skillsFormat(parsedData?.skills)
        //     ? parsedData?.skills?.map((s) => ({ name: s, proficiency: "1" }))
        //     : data.templates?.skills,
        experience: application?.Cv_data?.experience?.map((x) => ({
          from: x.from,
          companyName: x.companyName,
          to: x.to,
          position: x.position,
          responsibilities: Array.isArray(x.responsibilities)
            ? x.responsibilities
            : Array.isArray(x.keyAchievements)
            ? x.keyAchievements
            : typeof x.responsibilities === "string"
            ? x.responsibilities
                .split(".")
                .map((s) => s.trim())
                .filter(Boolean)
            : typeof x.keyAchievements === "string"
            ? x.keyAchievements
                .split(".")
                .map((s) => s.trim())
                .filter(Boolean)
            : [],
          // typeof x.keyAchievements == "string"
          //   ? x.keyAchievements
          //   : x.keyAchievements?.join(""),
        })),
      };
      setShowBeforeAfterModal(true);
      setPreviewApplication({
        alldata: application,
        previewApplication: updatedData,
      });
    } catch (error) {
      console.error("Error preparing before/after preview:", error);
      message.error("Failed to prepare before/after comparison.");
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

  const handleActionClick = (index) => {
    setOpenMenuIndex(openMenuIndex === index ? null : index);
  };

  // Sorting function
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  // Sort jobData based on sortConfig
  const getSortedData = () => {
    if (!jobData || jobData.length === 0) return [];

    const sortedData = [...jobData];

    if (sortConfig.key) {
      sortedData.sort((a, b) => {
        let aValue, bValue;

        if (sortConfig.key === "company") {
          aValue = (a.company || "").toLowerCase();
          bValue = (b.company || "").toLowerCase();
        } else if (sortConfig.key === "lastUpdated") {
          aValue = a.LastupdatedAt ? new Date(a.LastupdatedAt).getTime() : 0;
          bValue = b.LastupdatedAt ? new Date(b.LastupdatedAt).getTime() : 0;
        }

        if (aValue < bValue) {
          return sortConfig.direction === "asc" ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === "asc" ? 1 : -1;
        }
        return 0;
      });
    }

    return sortedData;
  };

  const sortedJobData = getSortedData();

  // Get sort icon
  const getSortIcon = (columnKey) => {
    if (sortConfig.key !== columnKey) {
      return <ArrowsUpDownIcon className="w-4 h-4 text-gray-400" />;
    }
    return sortConfig.direction === "asc" ? (
      <svg
        className="w-4 h-4 text-primarybtn"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M5 15l7-7 7 7"
        />
      </svg>
    ) : (
      <svg
        className="w-4 h-4 text-primarybtn"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 9l-7 7-7-7"
        />
      </svg>
    );
  };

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
                  onClick={() => {
                    getAxios(
                      "sub_user_details",
                      "post",
                      { userId: userid },
                      false
                    )
                      .then((res) => {
                        console.log(userid, "user id", res?.[0]);
                        dispatch(setSubscriptionDetails(res?.[0]));

                        const canCreate = checkPerformAction(
                          planDetails,
                          res?.[0],
                          "create",
                          jobData?.length || 0
                        );

                        if (canCreate) {
                          dispatch(setShowModal(true));
                        } else {
                          setUpgradeModalOpen(true);
                        }
                      })
                      .catch(console.log);
                  }}
                  className="flex items-center px-6 py-3 sm:px-4 sm:py-2 bg-primarybtn text-white text-base sm:text-sm rounded-full sm:rounded-full hover:bg-primarybtn/90 transition-colors whitespace-nowrap"
                >
                  {console.log(
                    planDetails,
                    subscriptionDetails,
                    "plan details",
                    "subscription details"
                  )}
                  <PlusIcon className="h-6 w-6 sm:h-5 sm:w-5 mr-2" />
                  Create New Job Application
                </button>
              </div>
            )}
          </div>
          <hr className="border-t border-gray-200 my-4" />
          {console.log(jobData, "check job data")}
          {jobIsLoading ? (
            <LoadingSkeleton />
          ) : jobError ? (
            <div className="text-red-600 text-center py-4">{jobError}</div>
          ) : jobData?.length === 0 || jobData == null ? (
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
                      {/* <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        Status
                      </th> */}
                      <th
                        className="px-6 py-4 text-left text-sm font-semibold text-gray-900 cursor-pointer hover:bg-gray-50 select-none"
                        onClick={() => handleSort("company")}
                      >
                        <div className="flex items-center gap-2">
                          <span>Company</span>
                          {getSortIcon("company")}
                        </div>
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
                      <th
                        className="px-6 py-4 text-left text-sm font-semibold text-gray-900 cursor-pointer hover:bg-gray-50 select-none"
                        onClick={() => handleSort("lastUpdated")}
                      >
                        <div className="flex items-center gap-2">
                          <span>Last Updated</span>
                          {getSortIcon("lastUpdated")}
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        <span className="text-blue-600 font-bold">Action</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedJobData?.map((application, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        {/* <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(
                              "Interested"
                            )}`}
                          >
                            Interested
                          </span>
                        </td> */}
                        {/* <td className="px-6 py-4">
                          <div className="text-sm font-semibold text-gray-900">
                            {application?.company && application?.company}
                          </div>
                          <div className="text-sm font-semibold text-gray-900">
                            {application.appliedjobtitle}
                          </div>
                        </td> */}
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            {/* Company Name */}

                            <div className="mt-1 flex items-center text-xs text-gray-500">
                              {/* {application.company && ( */}
                              <Building2 className="w-4 h-4 mr-1 text-gray-400" />
                              {/* )} */}
                              <span className="text-sm font-semibold text-gray-900">
                                {application.company || "No Company"}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            {/* Job Title */}
                            <span className="text-sm font-semibold text-gray-900">
                              {application.appliedjobtitle}
                            </span>

                            {/* Company Name */}
                            {/* {application?.company && (
                              <div className="mt-1 flex items-center text-xs text-gray-500">
                                <Building2 className="w-4 h-4 mr-1 text-gray-400" />
                                <span className="truncate">
                                  {application.company}
                                </span>
                              </div>
                            )} */}
                          </div>
                        </td>
                        {console.log(
                          application?.is_tailored,
                          "check tailored"
                        )}
                        <td className="px-6 py-4">
                          <button
                            className={
                              application?.is_tailored === undefined ||
                              application?.is_tailored
                                ? "px-4 py-1.5 text-sm text-gray-700 border rounded-full hover:bg-gray-50"
                                : "px-4 py-1.5 text-sm border rounded-full text-gray-400 bg-gray-100 rounded-full cursor-not-allowed"
                            }
                            title={
                              application?.is_tailored === undefined ||
                              application?.is_tailored
                                ? "Preview the tailored CV"
                                : "Resume is analyzed but not tailored"
                            }
                            onClick={() => handleOpenResume(application)}
                            // disabled={!application?.is_tailored}
                          >
                            Preview
                          </button>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            className={
                              application?.is_tailored === undefined ||
                              application?.is_tailored
                                ? "px-4 py-1.5 text-sm text-gray-700 border rounded-full hover:bg-gray-50"
                                : "px-4 py-1.5 text-sm border rounded-full text-gray-400 bg-gray-100 rounded-full cursor-not-allowed"
                            }
                            title={
                              application?.is_tailored === undefined ||
                              application?.is_tailored
                                ? "Preview the tailored CV"
                                : "Resume is analyzed but not tailored"
                            }
                            onClick={() => handleOpenCoverLetter(application)}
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
                            {application?.is_tailored == undefined ||
                            application?.is_tailored
                              ? "Open"
                              : "Analyzed"}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-500">
                          {application?.LastupdatedAt ? (
                            <span
                              title={moment(
                                application.LastupdatedAt
                              ).fromNow()}
                            >
                              {moment(application.LastupdatedAt).format(
                                "MMM DD YYYY, hh:mm A"
                              )}{" "}
                              {/* e.g., "2 days ago" */}
                            </span>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Dropdown
                            overlay={getMenuItems(application)}
                            trigger={["click"]}
                            placement="bottomRight"
                          >
                            <button
                              onClick={() => handleActionClick(index)} // You can track which row is open
                              className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100"
                            >
                              <EllipsisVerticalIcon className="w-5 h-5 text-gray-600" />
                            </button>
                          </Dropdown>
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
                  CV Analysis Report{" "}
                  <span className="text-sm font-medium text-primarybtn mt-1">
                    ( Based on the uploaded CV and JD )
                  </span>
                </Dialog.Title>
                {/* <Dialog.Title className="text-2xl font-bold text-gray-900 leading-tight">
                  CV Match Insights
                  <div className="text-sm font-medium text-primarybtn mt-1">
                    Based on your uploaded CV and Job Description
                  </div>
                </Dialog.Title> */}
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
                      <h3 className="text-xl font-semibold text-gray-800">
                        ATS Score
                      </h3>
                      {/* <p className="text-3xl font-bold text-gray-900">
                        {reportData?.atsScore || 0}%
                      </p> */}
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
                  {console.log(reportData, "check report data")}
                  {reportData?.jobDescription != null &&
                    reportData?.jobDescription != undefined &&
                    reportData?.jobDescription && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">
                          Uploaded Job Description
                        </h3>

                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: 0.1 }}
                          className="border rounded-xl bg-white overflow-hidden shadow-sm transition-all duration-300"
                        >
                          <div className="flex items-start p-4 hover:bg-gray-50 transition">
                            {/* Icon */}
                            <div className="mr-3 mt-0.5 p-2 rounded-full bg-gray-100 shadow-sm">
                              <DocumentTextIcon className="w-6 h-6 text-gray-600" />
                            </div>

                            {/* Content */}
                            <div className="flex-1">
                              <div className="flex justify-between">
                                <h3 className="text-lg font-semibold text-gray-800">
                                  {reportData?.appliedjobtitle || ""}
                                </h3>
                                {reportData.jobDescription.split(" ").length >
                                  40 && (
                                  <button
                                    onClick={() =>
                                      setIsExpanded((prev) => !prev)
                                    }
                                    className="text-sm text-primarybtn mt-2 hover:underline"
                                  >
                                    {isExpanded ? (
                                      <span className="flex items-center">
                                        Show less{" "}
                                        <ChevronUpIcon className="w-4 h-4 mr-1" />
                                      </span>
                                    ) : (
                                      <span className="flex items-center">
                                        {" "}
                                        Show more{" "}
                                        <ChevronDownIcon className="w-4 h-4 ml-1" />
                                      </span>
                                    )}
                                  </button>
                                )}
                              </div>
                              <p
                                className={`text-gray-700 text-sm leading-relaxed mt-1.5 p-1 transition-all duration-300 ${
                                  isExpanded ? "" : "line-clamp-4"
                                }`}
                              >
                                {reportData.jobDescription}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    )}

                  {/* Missed Keywords Section */}
                  {reportData?.missingKeywords?.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">
                        Missed Keywords
                      </h3>

                      <div className="flex flex-wrap gap-2 text-sm">
                        {reportData?.missingKeywords.map((keyword, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-red-100 text-red-700 font-medium"
                          >
                            {keyword}
                          </span>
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

              {/* Fixed Footer */}
              <div className="sticky bottom-0 bg-white px-8 py-4 border-t border-gray-200 rounded-b-xl">
                <div className="flex justify-end">
                  <button
                    onClick={() => setOpenReport(false)}
                    className="px-5 py-2 bg-white border border-gray-300 text-black rounded-full hover:bg-gray-100"
                  >
                    Close
                  </button>
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Before/After Comparison Modal */}
      {showBeforeAfterModal && (
        <ComparisonModal
          showBeforeAfterModal={showBeforeAfterModal}
          setShowBeforeAfterModal={setShowBeforeAfterModal}
          previewApplication={previewApplication}
        />
      )}

      {/* Download Loading Dialog */}
      <Transition.Root show={downloadLoading.isLoading} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => {}}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
          </Transition.Child>

          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center sm:items-center sm:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-sm sm:p-6">
                  <div>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full ">
                      <Spin size="large" />
                    </div>
                    <div className="mt-3 text-center sm:mt-5">
                      <Dialog.Title
                        as="h3"
                        className="text-base font-semibold leading-6 text-gray-900"
                      >
                        {downloadLoading.message ||
                          "Preparing your download..."}
                      </Dialog.Title>
                      <div className="mt-2">
                        <p className="text-sm text-gray-500">
                          Please wait while we prepare your file for download.
                          This may take a few moments.
                        </p>
                      </div>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
    </>
  );
}

export default Applications;
