import { Fragment, useRef, useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, Transition } from "@headlessui/react";
import {
  XMarkIcon,
  DocumentArrowUpIcon,
  ArrowPathIcon,
  ArrowPathRoundedSquareIcon,
} from "@heroicons/react/24/outline";
import axios from "axios";
import {
  setLoading,
  setData,
  setError,
  setShowModal,
  setJobData,
  setJobLoading,
  setJobError,
  setRestrictEdit,
  setJobIsLoading,
  setIsAnalyze,
} from "../store/slices/applicationKitSlice";
import ApplicationKitModal from "./ApplicationKitModal";
import { getAxios } from "../../api/axiosInstance";
import * as Mammoth from "mammoth";
import Cookies from "js-cookie";
import { message, Tooltip } from "antd";
import { setSubscriptionDetails } from "../store/slices/subscriptionSlice";
import ToneSlider from "./ToneSlider";
import ApplicationStyleStep from "./ApplicationStyleStep";
import {
  setShowFullScreenModal,
  updateExtractedDetails,
  setShowAnalyzeScreenModal,
  setAnalyzedData,
} from "../store/slices/resumeSlice";
import CVAnalyzeModal from "./CVAnalyzeModal";
import posthog from "posthog-js";
import {
  trackApplicationCompleted,
  trackApplicationAnalyzed,
} from "../utils/eventTracking";

// import SignUp_Kit from './SignUp_Kit';

const api = axios.create({
  baseURL: "https://n8n.ytlabs.click/webhook",
});

function ResumeUploadModal({ isOpen, onClose }) {
  const [jobDescription, setJobDescription] = useState("");
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const jdFileRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showApplicationKit, setShowApplicationKit] = useState(false);
  const [extractedCVText, setExtractedCVText] = useState("");
  const [jdExtractedText, setJdExtractedText] = useState("");
  const [cvFileType, setCVFileType] = useState("");
  const [jdFileType, setJdFileType] = useState("");
  const [selectedJdFile, setSelectedJdFile] = useState("");
  const [resumeType, setResumeType] = useState("upload");
  const [jobDescriptionType, setJobDescriptionType] = useState("text");
  const [linkedinURL, setLinkedinURL] = useState("");
  const [isDraggingCV, setIsDraggingCV] = useState(false);
  const [isDraggingJD, setIsDraggingJD] = useState(false);
  const [resumeList, setResumeList] = useState([]);
  const [primaryResume, setPrimaryResume] = useState("");
  const [expandedResumeList, setExpandedResumeList] = useState(false);
  const [isError, setIsError] = useState("");
  const [linkedinUrlError, setLinkedinUrlError] = useState("");
  const [isLoadingResumes, setIsLoadingResumes] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [tone, setTone] = useState(2);
  const [toneDetails, setToneDetails] = useState({
    label: "Neutral",
    description:
      "Professional but not stiff — versatile tone that works well for most industries.",
  });
  const [cvType, setCvType] = useState("generic");
  const [currentStep, setCurrentStep] = useState(1);

  const dispatch = useDispatch();
  const { isLoading, data, jobData, selectedApplicationKit } = useSelector(
    (state) => state.applicationKit
  );
  const userid = Cookies.get("userid");
  const { userProfileInfo } = useSelector((state) => state.auth);

  // if(file.type ==="application/vnd.openxmlformats-officedocument.wordprocessingml.document"){

  // }

  const isValidLinkedinUrl = (url) => {
    return /^((https?:\/\/)?(www\.)?)?linkedin\.com\/in\/[a-zA-Z0-9-_%]+\/?$/.test(
      url.trim()
    );
  };

  // Handle file selection
  const handleFileChange = (event, type) => {
    if (type != "jd") {
      const selectedFile = event.target.files[0];

      if (!selectedFile) return;
      setFile(selectedFile);
      // Check if file is a Word document
      if (
        selectedFile.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        setCVFileType("docx");
        // Read file as ArrayBuffer
        const reader = new FileReader();
        reader.readAsArrayBuffer(selectedFile);

        reader.onload = (event) => {
          const arrayBuffer = event.target.result;

          // Extract text using Mammoth.js
          Mammoth.extractRawText({ arrayBuffer })
            .then((result) => {
              setExtractedCVText(result.value);
            })
            .catch((error) => {
              console.error("Error extracting text:", error);
            });
        };
      } else {
        setCVFileType("pdf");
        setExtractedCVText("");
      }
    } else {
      const selectedFile = event.target.files[0];

      if (!selectedFile) return;
      setSelectedJdFile(selectedFile);
      // Check if file is a Word document
      if (
        selectedFile.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        setJdFileType("docx");
        // Read file as ArrayBuffer
        const reader = new FileReader();
        reader.readAsArrayBuffer(selectedFile);

        reader.onload = (event) => {
          const arrayBuffer = event.target.result;

          // Extract text using Mammoth.js
          Mammoth.extractRawText({ arrayBuffer })
            .then((result) => {
              setJobDescription(result.value);
            })
            .catch((error) => {
              console.error("Error extracting text:", error);
            });
        };
      } else {
        setJdFileType("pdf");
        setJobDescription("");
      }
    }
  };

  // Update handleDragOver and handleDragLeave to handle types
  const handleDragOver = (event, type) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy"; // Visual feedback
    if (type === "cv") setIsDraggingCV(true);
    if (type === "jd") setIsDraggingJD(true);
  };

  const handleDragLeave = (type) => {
    if (type === "cv") setIsDraggingCV(false);
    if (type === "jd") setIsDraggingJD(false);
  };

  // Update handleDrop to reset the correct dragging state
  const handleDrop = (event, type) => {
    event.preventDefault();
    if (type === "cv") setIsDraggingCV(false);
    if (type === "jd") setIsDraggingJD(false);

    if (!event.dataTransfer.files.length) return;
    const droppedFile = event.dataTransfer.files[0];

    if (type === "cv") {
      setFile(droppedFile);
      extractTextFromFile(droppedFile, setExtractedCVText, setCVFileType);
    } else if (type === "jd") {
      setSelectedJdFile(droppedFile); // Corrected typo here
      extractTextFromFile(droppedFile, setJobDescription, setJdFileType);
    }
  };

  const extractTextFromFile = (file, setText, setFileType) => {
    if (
      file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      setFileType("docx");
      const reader = new FileReader();
      reader.readAsArrayBuffer(file);
      reader.onload = (event) => {
        const arrayBuffer = event.target.result;
        Mammoth.extractRawText({ arrayBuffer })
          .then((result) => setText(result.value))
          .catch((error) => console.error("Error extracting text:", error));
      };
    } else {
      setFileType("pdf");
      setText("");
    }
  };

  const refreshJob = () => {
    dispatch(setJobData([])); // Clear previous data before new request
    dispatch(setJobLoading(true)); // Set loading true
    setCompanyName("");
    setTone(2);
    setToneDetails({
      label: "Neutral",
      description:
        "Professional but not stiff — versatile tone that works well for most industries.",
    });
    setCvType("generic");
    setCurrentStep(1);
    let data = JSON.stringify({
      userid: userid,
    });

    // Call API with GET method using query parameters
    getAxios("get-appkit", "post", data, false)
      .then((res) => {
        if (res?.length > 0 && Object.keys(res[0]).length > 0) {
          const reversedRes = [...res].reverse(); // ✅ make a shallow copy and reverse
          dispatch(setJobData(reversedRes)); // ✅ dispatch reversed data
          dispatch(setJobLoading(false));
        } else {
          dispatch(setJobLoading(false));
          // dispatch(setJobError(e?.message || "Something went wrong"));
        }
      })
      .catch((e) => {
        dispatch(setJobLoading(false));
        dispatch(setJobError(e?.message || "Something went wrong"));
        message.error("Error on getting job");
      });
  };

  const handleRefresh = () => {
    setCVFileType("");
    setJobDescription("");
    setJdFileType("");
    setFile(null);
    setExtractedCVText("");
    setJdExtractedText("");
    dispatch(setShowModal(false));
    setResumeType("upload");
    setJobDescriptionType("text");
    setPrimaryResume("");
    setIsError("");
    setLinkedinURL("");
    setCompanyName("");
    setTone(2);
    setToneDetails({
      label: "Neutral",
      description:
        "Professional but not stiff — versatile tone that works well for most industries.",
    });
    setCvType("generic");
    setCurrentStep(1);
  };

  const handleNext = () => {
    setCurrentStep(2);
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  // Form Submission
  const handleGenerate = async () => {
    setIsError("");
    // setShowApplicationKit(true);
    dispatch(setLoading(true));

    try {
      // Create form data for API request
      const formData = new FormData();
      const checkResumeType =
        resumeType == "upload" && cvFileType == "pdf" ? "file" : "text";
      const checkJDType =
        jobDescriptionType == "upload" && jdFileType == "pdf" ? "file" : "text";
      const type =
        resumeType == "existing" && checkJDType == "text"
          ? 5
          : resumeType == "existing" && checkJDType == "file"
          ? 6
          : checkResumeType == "text" && checkJDType == "text"
          ? 1
          : checkResumeType == "file" && checkJDType == "text"
          ? 2
          : checkResumeType == "file" && checkJDType == "file"
          ? 3
          : 4;

      formData.append(
        "jobDescription",
        checkJDType == "file" ? selectedJdFile : jobDescription
      );
      if (resumeType !== "existing" && resumeType != "linkedin") {
        formData.append(
          "cv",
          checkResumeType == "file"
            ? file
            : resumeType == "linkedin"
            ? linkedinURL
            : extractedCVText
        );
      }
      if (resumeType == "existing") {
        formData.append("cvid", primaryResume?._id);
      }
      if (resumeType != "linkedin") {
        formData.append("type", type);
      } else {
        formData.append("type", checkJDType == "file" ? 2 : 1);
        formData.append("linkedinurl", linkedinURL);
      }
      formData.append("userid", userid);
      formData.append("tone", toneDetails?.label);
      formData.append("cvType", cvType);
      if (companyName?.trim()) {
        formData.append("companyName", companyName.trim());
      }

      // const formData1 = new FormData();
      // const postData = checkResumeType=="linkedin"?formData1:formData
      const url = resumeType == "linkedin" ? "cv-engine-li" : "Cvengine-V2";
      // getAxios("cv-store", "post", formData, true)
      getAxios(url, "post", formData, true)
        .then((res) => {
          getAxios("sub_user_details", "post", { userId: userid }, false)
            .then((res) => {
              dispatch(setSubscriptionDetails(res?.[0]));
            })
            .catch(console.log);
          // setLoading(false);
          if (jobData?.length == 2) {
            dispatch(setRestrictEdit(true));
          }
          console.log(res, "check response from an api");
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
              keyAchievements: x.keyAchievements,
            })),
            appliedJobTitle:
              parsedData?.appliedJobTitle ||
              selectedApplicationKit?.appliedjobtitle,
          };
          dispatch(updateExtractedDetails(modifiedData));
          dispatch(
            setData({
              coverLetter: res?.[0]?.coverLetter,
              templates: res?.[0],
              application_kit_id: res?.[0]?.Application_id,
              followUp: res?.[0]?.followUp,
            })
          );
          // handleRefresh();
          refreshJob();
        })
        .catch((e) => {
          setLoading(false);
          console.error("Generation error:", e);
          const errorMessage =
            e?.response?.status === 413
              ? "Please check the uploaded file, its size is too large to process"
              : e.message ||
                e?.response?.data?.message ||
                "There is an issue in processing your cv, please try again";
          dispatch(setError(errorMessage));
          // message.error(e.message);
          // setIsError(
          //   e?.response?.data?.message ||
          //     "There is an issue in processing your cv, please try again"
          // );
          // message.error(
          //   e?.response?.data?.message ||
          //     e.message ||
          //     "There is an issue in processing your cv, please try again"
          // );
          setShowApplicationKit(false);
          setIsError(errorMessage);
        });
    } catch (err) {
      console.error("Generation error:", err);
      dispatch(setError(err.message));
      // dispatch(setData(null));
    }
  };

  const handlePostHog = (category, label) => {
    posthog.identify(userProfileInfo._id, {
      email: userProfileInfo.email,
      name: userProfileInfo.name,
    });

    posthog.capture("button_clicked", {
      category: category,
      label: label,
    });
  };

  // Form Submission
  const handleAnalyze = async () => {
    setIsError("");
    // setShowApplicationKit(true);
    dispatch(setLoading(true));
    dispatch(setIsAnalyze(true));

    try {
      // Create form data for API request
      const formData = new FormData();
      const checkResumeType =
        resumeType == "upload" && cvFileType == "pdf" ? "file" : "text";
      const checkJDType =
        jobDescriptionType == "upload" && jdFileType == "pdf" ? "file" : "text";
      const type =
        resumeType == "existing" && checkJDType == "text"
          ? 5
          : resumeType == "existing" && checkJDType == "file"
          ? 6
          : checkResumeType == "text" && checkJDType == "text"
          ? 1
          : checkResumeType == "file" && checkJDType == "text"
          ? 2
          : checkResumeType == "file" && checkJDType == "file"
          ? 3
          : 4;

      formData.append(
        "jobDescription",
        checkJDType == "file" ? selectedJdFile : jobDescription
      );
      if (resumeType !== "existing" && resumeType != "linkedin") {
        formData.append(
          "cv",
          checkResumeType == "file"
            ? file
            : resumeType == "linkedin"
            ? linkedinURL
            : extractedCVText
        );
      }
      if (resumeType == "existing") {
        formData.append("cvid", primaryResume?._id);
      }
      if (resumeType != "linkedin") {
        formData.append("type", type);
      } else {
        formData.append("type", checkJDType == "file" ? 2 : 1);
        formData.append("linkedinurl", linkedinURL);
      }
      formData.append("userid", userid);
      formData.append("tone", toneDetails?.label);
      formData.append("cvType", cvType);
      if (companyName?.trim()) {
        formData.append("company", companyName.trim());
      }

      // const formData1 = new FormData();
      // const postData = checkResumeType=="linkedin"?formData1:formData
      const url = resumeType == "linkedin" ? "analyze-li" : "analyze";
      // getAxios("cv-store", "post", formData, true)
      getAxios(url, "post", formData, true)
        .then((res) => {
          dispatch(setShowAnalyzeScreenModal(true));
          dispatch(setIsAnalyze(false));
          handlePostHog("cv_analyze", "analyze_button_clicked");

          // Track application analyzed
          trackApplicationAnalyzed({
            userId: userid,
            email: userProfileInfo?.email,
            applicationId: res?.application_id || Date.now().toString(),
            atsScore: res?.[0]?.atsScore || res?.[0]?.score,
            analysisType: "cv_analysis",
          });

          // Track application completed (AddToCart conversion)
          trackApplicationCompleted({
            userId: userid,
            email: userProfileInfo?.email,
            applicationId: res?.application_id || Date.now().toString(),
          });
          // let parsedData =
          //   typeof res?.[0] == "string" ? JSON.parse(res?.[0]) : res?.[0];
          // const skillsFormat = (data) => {
          //   return (
          //     Array.isArray(data) &&
          //     data.every((item) => typeof item === "string")
          //   );
          // };
          // let modifiedData = {
          //   ...parsedData,
          //   skills:
          //     typeof res?.[0] == "string"
          //       ? parsedData.skills.map((skill1) => ({ skill: skill1 }))
          //       : skillsFormat(parsedData?.skills)
          //       ? parsedData?.skills?.map((s) => ({
          //           name: s,
          //           proficiency: "1",
          //         }))
          //       : res?.[0]?.skills,
          //   awardsandAcknowledgements: parsedData.awardsandAcknowledgements.map(
          //     (x) => ({ achievements: x })
          //   ),
          //   address: parsedData?.location?.address,
          //   experience: parsedData.experience?.map((x) => ({
          //     from: x.from,
          //     companyName: x.companyName,
          //     to: x.to,
          //     position: x.position,
          //     keyAchievements: x.keyAchievements,
          //   })),
          // };
          // dispatch(updateExtractedDetails(modifiedData));
          console.log(res, "check response from an api");
          dispatch(setAnalyzedData(res?.[0]));
          dispatch(setJobIsLoading(false));
          refreshJob();
          console.log(res?.[0], "check analyzed response");
          // handleRefresh();
          // refreshJob();
        })
        .catch((e) => {
          setLoading(false);
          console.error("Generation error:", e);
          const errorMessage =
            e?.response?.status === 413
              ? "Please check the uploaded file, its size is too large to process"
              : e.message ||
                e?.response?.data?.message ||
                "There is an issue in processing your cv, please try again";
          dispatch(setError(errorMessage));
          // message.error(e.message);
          // setIsError(
          //   e?.response?.data?.message ||
          //     "There is an issue in processing your cv, please try again"
          // );
          // message.error(
          //   e?.response?.data?.message ||
          //     e.message ||
          //     "There is an issue in processing your cv, please try again"
          // );
          setShowApplicationKit(false);
          setIsError(errorMessage);
        });
    } catch (err) {
      console.error("Generation error:", err);
      dispatch(setError(err.message));
      // dispatch(setData(null));
    }
  };

  const handleApplicationKitClose = () => {
    setShowApplicationKit(false);
    dispatch(setShowModal(false));
    handleRefresh();
    setIsError("");
    setCompanyName("");
    setTone(2);
    setToneDetails({
      label: "Neutral",
      description:
        "Professional but not stiff — versatile tone that works well for most industries.",
    });
  };

  const handleResumeType = (type) => {
    if (type != resumeType) {
      setResumeType(type);
      setFile(null);
      setLinkedinURL("");
      setExtractedCVText("");
      setIsError("");
    }
  };

  const handleJobDescriptionType = (type) => {
    if (type != jobDescriptionType) {
      setJobDescriptionType(type);
      setJobDescription("");
      setJdExtractedText("");
      setSelectedJdFile(null);
    }
  };
  console.log(tone, toneDetails, "selcted tone");
  useEffect(() => {
    if (resumeType === "existing") {
      setIsLoadingResumes(true);
      const payload = JSON.stringify({ userid });
      getAxios("getprfile-v2", "post", payload, false)
        .then((res) => {
          const data = res?.[0]?.ALL_CV || [];
          setResumeList(data);
          if (data?.filter((x) => x.isPrimary).length > 0) {
            setPrimaryResume(data?.find((x) => x.isPrimary));
          }
          // console.log(data, "test");
        })
        .catch(() => {
          setResumeList([]);
        })
        .finally(() => {
          setIsLoadingResumes(false);
        });
    }
  }, [resumeType]);

  const checkJdData =
    jobDescriptionType == "upload" && jdFileType == "pdf"
      ? !selectedJdFile
      : !jobDescription?.trim();

  // const checkCvData =
  //   resumeType === "upload" && cvFileType === "pdf"
  //     ? !file
  //     : resumeType === "linkedin"
  //     ? !linkedinURL?.trim()
  //     : resumeType === "existing"
  //     ? !primaryResume
  //     : !extractedCVText?.trim();

  const checkCvData =
    resumeType === "upload" && cvFileType === "pdf"
      ? !file
      : resumeType === "linkedin"
      ? !linkedinURL?.trim() || !!linkedinUrlError
      : resumeType === "existing"
      ? !primaryResume
      : !extractedCVText?.trim();

  const isValidURL = (string) => {
    const urlPattern = new RegExp(
      "^(https?:\\/\\/)?" + // validate protocol
        "((([a-zA-Z\\d]([a-zA-Z\\d-]*[a-zA-Z\\d])*)\\.)+[a-zA-Z]{2,}|" + // domain name
        "((\\d{1,3}\\.){3}\\d{1,3}))" + // OR ipv4
        "(\\:\\d+)?(\\/[-a-zA-Z\\d%_.~+]*)*" + // port and path
        "(\\?[;&a-zA-Z\\d%_.~+=-]*)?" + // query string
        "(\\#[-a-zA-Z\\d_]*)?$", // fragment locator
      "i"
    );
    return !!urlPattern.test(string);
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (resumeType === "linkedin" && linkedinURL.trim()) {
        const isValid =
          /^((https?:\/\/)?(www\.)?)?linkedin\.com\/in\/[a-zA-Z0-9-_%]+\/?$/.test(
            linkedinURL.trim()
          );
        if (!isValid) {
          setLinkedinUrlError("Please enter a valid LinkedIn Profile");
        } else {
          setLinkedinUrlError("");
        }
      }
    }, 400); // Debounce duration

    return () => clearTimeout(timeout); // Cleanup
  }, [linkedinURL, resumeType]);

  const onChangeTone = (details, value) => {
    console.log(details, value, "value");
    setTone(value);
    setToneDetails(details);
  };
  return (
    <>
      <Transition.Root show={isOpen && !showApplicationKit} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => {
            onClose();
            handleApplicationKitClose();
          }}
        >
          <Transition.Child
            as="div"
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 z-10 flex items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative flex flex-col bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh]">
                {/* Fixed Header */}
                <div className="flex-shrink-0 px-6 pt-5 pb-4 border-b border-gray-200">
                  <div className="absolute right-4 top-4">
                    <button
                      type="button"
                      className="text-gray-400 hover:text-gray-500 focus:outline-none"
                      onClick={handleRefresh}
                    >
                      <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="text-center">
                    <Dialog.Title className="text-xl font-semibold leading-6 text-gray-900">
                      Generate a {/* <span className="text-primarybtn"> */}
                      New Application Kit
                      {/* </span> */}
                    </Dialog.Title>
                    {/* Step Indicators */}
                    <div className="flex items-center justify-center gap-2 mt-4">
                      <div
                        className={`flex flex-col items-center ${
                          currentStep === 1 ? "opacity-100" : "opacity-50"
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                            currentStep === 1
                              ? "bg-blue-500 text-white"
                              : "bg-gray-300 text-gray-600"
                          }`}
                        >
                          1
                        </div>
                        <span className="text-sm font-medium text-gray-700 mt-2">
                          Details
                        </span>
                      </div>
                      <div className="w-16 h-0.5 bg-gray-300 mb-6"></div>
                      <div
                        className={`flex flex-col items-center ${
                          currentStep === 2 ? "opacity-100" : "opacity-50"
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                            currentStep === 2
                              ? "bg-blue-500 text-white"
                              : "bg-gray-300 text-gray-600"
                          }`}
                        >
                          2
                        </div>
                        <span className="text-sm font-medium text-gray-700 mt-2">
                          Application Style
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto px-6 py-4">
                  {currentStep === 1 && (
                    <>
                      {/* Company Name Input */}
                      <div className="mt-3">
                        <div className="flex items-center gap-3 mb-2">
                          {/* <div className="w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-semibold flex-shrink-0">
                        1
                      </div> */}
                          <label
                            htmlFor="companyName"
                            className="block text-sm font-medium text-gray-900"
                          >
                            Company Name{" "}
                            <span className="text-gray-500">(Optional)</span>
                          </label>
                        </div>
                        <input
                          id="companyName"
                          type="text"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                          placeholder="e.g., OpenAI, Google, Tesla"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                        />
                        <p className="mt-2 text-xs text-gray-500">
                          Helps us personalize your materials for this specific
                          company
                        </p>
                      </div>

                      {/* Resume Input */}
                      <div className="mt-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Resume Input
                        </label>
                        <div className="flex space-x-2">
                          <button
                            className={`px-4 py-2 text-sm rounded-md border-2 ${
                              resumeType === "upload"
                                ? " text-primarybtn border-primarybtn"
                                : "bg-gray-200"
                            }`}
                            onClick={() => handleResumeType("upload")}
                          >
                            Upload Resume
                          </button>
                          <button
                            className={`px-4 py-2 text-sm rounded-md border-2 ${
                              resumeType === "existing"
                                ? " text-primarybtn border-primarybtn"
                                : "bg-gray-200"
                            }`}
                            onClick={() => handleResumeType("existing")}
                          >
                            Choose from Uploaded Resumes
                          </button>
                          {/* <button
                        className={`px-4 py-2 text-sm rounded-md border-2 ${
                          resumeType === "linkedin"
                            ? "text-primarybtn border-primarybtn"
                            : "bg-gray-200"
                        }`}
                        onClick={() => handleResumeType("linkedin")}
                        // disabled={true}
                      >
                        LinkedIn Profile
                      </button>*/}
                        </div>

                        {resumeType === "upload" && (
                          <div
                            data-drop-target="cv"
                            className={`mt-3  bg-primarybtn rounded-lg p-6 cursor-pointer text-center transition 
                        ${
                          isDraggingCV
                            ? "border-primarybtn bg-primarybtn"
                            : "border-gray-300 hover:border-primarybtn"
                        }
                        ${file ? " border-primarybtn" : ""}`}
                            onDragOver={(e) => handleDragOver(e, "cv")}
                            onDragLeave={() => handleDragLeave("cv")}
                            onDrop={(event) => handleDrop(event, "cv")}
                            onClick={() => fileInputRef.current?.click()}
                            // onClick={() => !file && fileInputRef.current?.click()}
                          >
                            <input
                              type="file"
                              ref={fileInputRef}
                              onChange={(e) => handleFileChange(e, "cv")}
                              accept=".pdf,.docx"
                              className="hidden"
                            />
                            <DocumentArrowUpIcon
                              className={`mx-auto h-10 w-10 ${
                                file ? "text-white" : "text-white"
                              }`}
                            />
                            {file ? (
                              <p className="mt-2 flex items-center justify-center gap-2 text-sm text-white">
                                {file.name}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation(); // Prevents triggering file picker
                                    setFile(null); // Clears the uploaded file
                                  }}
                                  className="hover:text-red-400"
                                  title="Remove"
                                >
                                  <XMarkIcon className="h-4 w-4 text-white hover:text-red-400" />
                                </button>
                              </p>
                            ) : (
                              <p className="mt-2 text-sm text-white text-center">
                                Drag & Drop your Resume or{" "}
                                <b>Click to Upload</b>
                                <br />
                                <span className="text-xs">
                                  (Supports PDF or DOCX, Max 2MB)
                                </span>
                              </p>
                            )}
                          </div>
                        )}

                        {/* {resumeType === "linkedin" && (
                      <>
                        <input
                          type="text"
                          className="mt-3 w-full px-3 py-2 border rounded-md"
                          placeholder="Enter your LinkedIn profile URL"
                          value={linkedinURL}
                          onChange={(e) => setLinkedinURL(e.target.value)}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Find your LinkedIn public profile URL
                        </p>
                      </>
                    )} */}
                        {resumeType === "linkedin" && (
                          <div className="mt-3">
                            <input
                              type="text"
                              className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                linkedinUrlError
                                  ? "border-red-500"
                                  : "border-gray-300"
                              }`}
                              placeholder="Enter your LinkedIn profile URL"
                              value={linkedinURL}
                              onChange={(e) => {
                                setLinkedinURL(e.target.value);
                                if (linkedinUrlError) setLinkedinUrlError(""); // clear as user types
                              }}
                              // onBlur={() => {
                              //   if (
                              //     linkedinURL.trim() &&
                              //     !isValidLinkedinUrl(linkedinURL)
                              //   ) {
                              //     setLinkedinUrlError(
                              //       "Please enter a valid LinkedIn URL"
                              //     );
                              //   } else {
                              //     setLinkedinUrlError("");
                              //   }
                              // }}
                            />
                            {linkedinUrlError && (
                              <p className="text-xs text-red-500 mt-1">
                                {linkedinUrlError}
                              </p>
                            )}
                            <p className="text-xs text-gray-500 mt-1">
                              Find your LinkedIn public profile URL
                            </p>
                          </div>
                        )}

                        {resumeType === "existing" && (
                          <div className="mt-2 space-y-3">
                            {isLoadingResumes ? (
                              <div className="flex justify-center items-center bg-gray-100 p-8 rounded-md">
                                <div className="flex flex-col items-center">
                                  <div className="w-8 h-8 border-4 border-primarybtn border-t-transparent rounded-full animate-spin"></div>
                                  <p className="mt-3 text-sm text-gray-600">
                                    Loading resumes...
                                  </p>
                                </div>
                              </div>
                            ) : resumeList.length === 0 ? (
                              <div className="text-gray-500 text-sm bg-gray-100 p-4 rounded-md">
                                No resumes found. Please upload a resume to get
                                started.
                              </div>
                            ) : !expandedResumeList ? (
                              <div className="flex justify-between items-center bg-gray-100 p-3 rounded-md">
                                {console.log(primaryResume, "primary resume")}
                                <span className="text-black font-small">
                                  {primaryResume
                                    ? (primaryResume?.firstName || "") +
                                      " " +
                                      (primaryResume?.lastName || "")
                                    : "Fetching resumes ..."}
                                </span>
                                {/* {console.log(primaryResume, "check primary resume")} */}
                                {primaryResume && (
                                  <Tooltip
                                    title="Replace Resume"
                                    placement="top"
                                  >
                                    <button
                                      className="text-primarybtn p-2 rounded-full hover:bg-gray-200"
                                      onClick={() =>
                                        setExpandedResumeList(true)
                                      }
                                      // title="Replace Resume"
                                    >
                                      <ArrowPathRoundedSquareIcon className="h-6 w-6" />
                                    </button>
                                  </Tooltip>
                                )}
                              </div>
                            ) : (
                              <div className="bg-gray-100 p-3 rounded-md space-y-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Previously Uploaded Resumes
                                </label>
                                {/* Custom scrollbar: 120px max height, slim scrollbar with no arrow buttons */}
                                <div className="max-h-[120px] overflow-y-auto space-y-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-200 [&::-webkit-scrollbar-thumb]:bg-gray-400 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-button]:hidden">
                                  {resumeList?.length > 0 &&
                                    resumeList.map((resume, index) => (
                                      <div
                                        key={index}
                                        className={`flex justify-between items-center px-3 py-2 rounded cursor-pointer ${
                                          resume?._id === primaryResume?._id
                                            ? "font-semibold"
                                            : "hover:bg-gray-200"
                                        }`}
                                        onClick={() => {
                                          setPrimaryResume(resume);
                                          setExpandedResumeList(false);
                                        }}
                                      >
                                        {console.log(
                                          primaryResume,
                                          "primary resume"
                                        )}{" "}
                                        <span>
                                          {resume?.firstName +
                                            " " +
                                            resume?.lastName}
                                        </span>
                                        {resume?._id === primaryResume?._id && (
                                          <span className="text-primarybtn text-xs">
                                            Active Resume
                                          </span>
                                        )}
                                      </div>
                                    ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Job Description */}
                      {/* Job Description Input */}
                      <div className="mt-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Provide the Job Description
                        </label>
                        <div className="flex space-x-2">
                          <button
                            className={`px-4 py-2 text-sm rounded-md border-2 ${
                              jobDescriptionType === "text"
                                ? "text-primarybtn border-primarybtn"
                                : "bg-gray-200"
                            }`}
                            onClick={() => handleJobDescriptionType("text")}
                          >
                            Enter Text
                          </button>
                          <button
                            className={`px-4 py-2 text-sm rounded-md border-2 ${
                              jobDescriptionType === "upload"
                                ? "text-primarybtn border-primarybtn"
                                : "bg-gray-200"
                            }`}
                            onClick={() => handleJobDescriptionType("upload")}
                          >
                            Upload File
                          </button>
                          {/* <button
                        className={`px-4 py-2 text-sm rounded-md border-2 ${
                          jobDescriptionType === "linkedin"
                            ? "text-primarybtn border-primarybtn"
                            : "bg-gray-200"
                        }`}
                        disabled={true}
                        onClick={() => handleJobDescriptionType("linkedin")}
                      >
                        Job URL
                      </button> */}
                        </div>

                        {jobDescriptionType === "text" && (
                          <textarea
                            rows={6}
                            className="block mt-3 w-full rounded-md border focus:ring-primarybtn focus:border-primarybtn sm:text-sm p-3"
                            placeholder="Paste the job description here"
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                          />
                        )}
                        {jobDescriptionType === "upload" && (
                          <div
                            data-drop-target="jd"
                            className={`mt-3  bg-primarybtn rounded-lg p-6 cursor-pointer text-center transition 
                        ${
                          isDraggingJD
                            ? " bg-primarybtn bg-primarybtn"
                            : "border-gray-300 hover:border-primarybtn"
                        }
                        ${selectedJdFile ? "border-primarybtn" : ""}`}
                            onDragOver={(e) => handleDragOver(e, "jd")}
                            onDragLeave={() => handleDragLeave("jd")}
                            onDrop={(event) => handleDrop(event, "jd")}
                            onClick={() => jdFileRef.current?.click()}
                          >
                            <input
                              type="file"
                              ref={jdFileRef}
                              onChange={(e) => handleFileChange(e, "jd")}
                              accept=".pdf,.docx"
                              className="hidden"
                            />
                            <DocumentArrowUpIcon
                              className={`mx-auto h-12 w-12 ${
                                selectedJdFile ? "text-white" : "text-white"
                              }`}
                            />
                            {selectedJdFile ? (
                              <div className="mt-2 flex items-center justify-center gap-2 text-white text-sm">
                                <span>{selectedJdFile.name}</span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedJdFile(null);
                                  }}
                                  className="hover:text-red-400"
                                  title="Remove"
                                >
                                  <XMarkIcon className="h-4 w-4 text-white hover:text-red-400" />
                                </button>
                              </div>
                            ) : (
                              <p className="mt-2 text-sm text-white text-center">
                                Drag & Drop your Job Description or{" "}
                                <b>Click to Upload</b>
                                <br />
                                <span className="text-xs">
                                  (Supports PDF or DOCX, Max 2MB)
                                </span>
                              </p>
                            )}
                          </div>
                        )}
                        {jobDescriptionType === "linkedin" && (
                          <input
                            type="text"
                            className="mt-3 w-full px-3 py-2 border rounded-md"
                            // className={`mt-3 w-full px-3 py-2 border rounded-md
                            //   ${
                            //   jobDescription?.trim() && !isValidURL(jobDescription)
                            //     ? "border-gray-300"
                            //     : "border-red-500"
                            // }
                            // `}
                            placeholder="Enter your LinkedIn Job Description"
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                          />
                        )}
                      </div>
                      {isError && (
                        <div className="mt-2 text-center">
                          <p className="text-red-600 text-sm font-medium">
                            {isError}
                          </p>
                        </div>
                      )}
                    </>
                  )}

                  {currentStep === 2 && (
                    <ApplicationStyleStep
                      cvType={cvType}
                      setCvType={setCvType}
                      tone={tone}
                      onChangeTone={onChangeTone}
                    />
                  )}
                </div>

                {/* Fixed Footer */}
                <div className="flex-shrink-0 px-6 py-4 border-t border-gray-200 bg-gray-50">
                  <div className="flex justify-between">
                    {currentStep === 1 ? (
                      <>
                        <button
                          className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-300"
                          onClick={handleApplicationKitClose}
                        >
                          Close
                        </button>
                        <button
                          className={`flex items-center rounded-lg px-4 py-2 text-sm font-semibold shadow-sm ${
                            checkJdData || checkCvData
                              ? "bg-gray-300 text-gray-500"
                              : "bg-primarybtn hover:bg-primarybtn text-white"
                          }`}
                          onClick={handleNext}
                          disabled={checkJdData || checkCvData}
                        >
                          Continue
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-300"
                          onClick={handleBack}
                        >
                          Back
                        </button>
                        <button
                          className="flex items-center rounded-lg px-4 py-2 text-sm font-semibold shadow-sm bg-primarybtn hover:bg-primarybtn text-white"
                          onClick={handleAnalyze}
                        >
                          Analyze to Generate Application
                        </button>
                      </>
                    )}
                    {currentStep === 1 && (
                      <div style={{ display: "none", gap: "10px" }}>
                        <button
                          className={`flex items-center rounded-lg px-4 py-2 text-sm font-semibold  shadow-sm ${
                            checkJdData || checkCvData
                              ? "bg-gray-300 text-gray-500"
                              : "bg-primarybtn hover:bg-primarybtn text-white"
                          }`}
                          onClick={handleAnalyze}
                          disabled={checkJdData || checkCvData}
                        >
                          Analyze to Generate Application
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>

      <ApplicationKitModal
        isOpen={showApplicationKit}
        onClose={handleApplicationKitClose}
      />
    </>
  );
}

export default ResumeUploadModal;
