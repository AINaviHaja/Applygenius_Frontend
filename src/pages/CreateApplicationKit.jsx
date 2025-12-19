import React, { useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ArrowRightIcon,
  FileIcon,
  LinkedinIcon,
  Trash2Icon,
  XIcon,
  ArrowLeftIcon,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  setData,
  setError,
  setInitialPopup,
  setIsAnalyze,
  setJobData,
  setJobError,
  setJobIsLoading,
  setJobLoading,
  setLoading,
} from "../store/slices/applicationKitSlice";
import { getAxios } from "../../api/axiosInstance";
import ApplicationKitModal from "../components/ApplicationKitModal";
import Cookies from "js-cookie";
import { message } from "antd";
import { setUserProfileInfo } from "../store/slices/authSlice";
import {
  setAnalyzedData,
  setInitCvFileType,
  setInitextractedCVText,
  setInitFile,
  setInitResumeType,
  setShowAnalyzeScreenModal,
  setInitJdFileType,
  setInitJobDescription,
  setInitJobDescriptionType,
  setInitSelectedJdFile,
} from "../store/slices/resumeSlice";
import { setSubscriptionDetails } from "../store/slices/subscriptionSlice";
import { DocumentArrowUpIcon, XMarkIcon } from "@heroicons/react/24/outline";
import * as Mammoth from "mammoth";
import ToneSlider from "../components/ToneSlider";
import ApplicationStyleStep from "../components/ApplicationStyleStep";
import { extractFileMeta } from "../utils/extractFileMeta";
import {
  trackApplicationStarted,
  trackNewApplication,
  trackApplicationViewed,
  trackApplicationCompleted,
  trackApplicationAnalyzed,
  trackFirstApplicationCompleted,
} from "../utils/eventTracking";
import { trackRedditConversion } from "../utils/redditConversionTracking";

function CreateApplicationKit({
  isModal = false,
  onComplete = null,
  originalFile,
  setOriginalFile,
  userInfo,
  setUserInfo,
  linkedinUrl,
  setLinkedinUrl,
  OriginalJDFile,
  setOriginalJDFile,
}) {
  const [showApplicationKit, setShowApplicationKit] = useState(false);
  const [isDraggingCV, setIsDraggingCV] = useState(false);
  const [isDraggingJD, setIsDraggingJD] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [tone, setTone] = useState(2);
  const [toneDetails, setToneDetails] = useState({
    label: "Neutral",
    description:
      "Professional but not stiff — versatile tone that works well for most industries.",
  });
  const [cvType, setCvType] = useState("generic");
  const [currentStep, setCurrentStep] = useState(1);
  const jdFileRef = useRef(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const {
    initCvFileType,
    initextractedCVText,
    initFile,
    initResumeType,
    initjobDescription,
    initjdFileType,
    initselectedJdFile,
    initjobDescriptionType,
  } = useSelector((state) => state.resume);

  const userid = Cookies.get("userid");
  const { userProfileInfo } = useSelector((state) => state.auth);
  console.log(userProfileInfo, "check application kit");
  // This would typically come from the previous screen or context
  const resumeData = initFile || {
    name: "John Doe",
    title: "Software Engineer",
    fileName: "john_doe_resume.pdf",
  };
  // console.log(initFile?.name, "check init file");
  const handleClose = () => {
    navigate(-1); // Go back to previous page
  };

  const handleGoBack = () => {
    if (isModal && onComplete) {
      // Go back to onboarding step 2
      onComplete("back");
    }
  };

  const handleApplicationKitClose = () => {
    setShowApplicationKit(false);
    // dispatch(setShowModal(false));
    // handleRefresh();
  };

  const handleJobDescriptionType = (type) => {
    console.log(type, "check type", initjobDescriptionType);
    if (type != initjobDescriptionType) {
      console.log(type, "if called check type");
      dispatch(setInitJobDescriptionType(type));
      dispatch(setInitJobDescription(""));
      // setJdExtractedText("");
      // dispatch(setInitSelectedJdFile(null));
      setOriginalJDFile(null);
    }
  };

  const handleNext = () => {
    setCurrentStep(2);
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  const refreshJob = () => {
    dispatch(setJobData([])); // Clear previous data before new request
    dispatch(setJobLoading(true)); // Set loading true
    let data = JSON.stringify({
      userid: userid,
    });
    setCompanyName("");
    setTone(2);
    setToneDetails({
      label: "Neutral",
      description:
        "Professional but not stiff — versatile tone that works well for most industries.",
    });
    setCvType("generic");
    setCurrentStep(1);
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
        message.error("Error on getting application kit data");
      });
  };

  console.log(originalFile, "original file");
  // const handleGenerate = async () => {
  //   // if (!jobDescription.trim()) {
  //   //   message.warning("Please enter a job description");
  //   //   return;
  //   // }

  //   setShowApplicationKit(true);
  //   dispatch(setLoading(true));

  //   try {
  //     // Create form data for API request

  //     const checkResumeType =
  //       initResumeType == "resume" && initCvFileType == "pdf" ? "file" : "text";
  //     const checkJDType =
  //       jobDescriptionType == "upload" && jdFileType == "pdf" ? "file" : "text";
  //     const type =
  //       checkResumeType == "text" && checkJDType == "text"
  //         ? 1
  //         : checkResumeType == "file" && checkJDType == "text"
  //         ? 2
  //         : checkResumeType == "file" && checkJDType == "file"
  //         ? 3
  //         : 4;
  //     const formData = new FormData();
  //     formData.append(
  //       "jobDescription",
  //       checkJDType == "file" ? selectedJdFile : jobDescription
  //     );
  //     if (initResumeType == "resume") {
  //       formData.append(
  //         "cv",
  //         checkResumeType == "file"
  //           ? originalFile
  //           : // : initResumeType == 'linkedin'
  //             // ? linkedinURL
  //             initextractedCVText
  //       );
  //       formData.append("type", type);
  //     } else if (initResumeType == "linkedin") {
  //       formData.append("linkedinurl", linkedinUrl);
  //       formData.append("type", checkJDType == "file" ? 2 : 1);
  //     }
  //     formData.append("userid", userid);
  //     formData.append("tone", toneDetails?.label);
  //     const url = initResumeType == "linkedin" ? "cv-engine-li" : "Cvengine-V2";
  //     getAxios(url, "post", formData, true)
  //       .then((res) => {
  //         // setLoading(false);
  //         dispatch(setInitialPopup(true));
  //         getAxios("getprfile-v2", "post", { userid: userid }, false)
  //           .then((res) => {
  //             dispatch(setUserProfileInfo(res?.[0]?.Personal_info));
  //           })
  //           .catch((e) => {
  //             console.log(e);
  //           });
  //         setOriginalFile("");
  //         dispatch(setInitFile({}));
  //         // setUploadMethod("resume");
  //         dispatch(setInitResumeType(""));
  //         dispatch(setInitCvFileType(""));
  //         dispatch(setInitextractedCVText(""));
  //         setJobDescription("");
  //         setInitextractedCVText("");
  //         setJobDescriptionType("text");
  //         setSelectedJdFile(null);

  //         // dispatch(setUserProfileInfo(userInfo));
  //         dispatch(
  //           setData({
  //             coverLetter: res?.[0]?.coverLetter,
  //             templates: res?.[0],
  //             application_kit_id: res?.[0]?.Application_id,
  //             followUp: res?.[0]?.followUp,
  //           })
  //         );
  //         // handleRefresh();
  //         refreshJob();
  //         getAxios("sub_user_details", "post", { userId: userid }, false)
  //           .then((res) => {
  //             dispatch(setSubscriptionDetails(res?.[0]));
  //           })
  //           .catch(console.log);
  //         onComplete();
  //       })
  //       .catch((e) => {
  //         setLoading(false);
  //         console.error("Generation error:", e);
  //         dispatch(setError(e.message));
  //         message.error("Error on generating tailored cv");
  //       });
  //     // Create a serializable version of the file data

  //     // const response = await api.post("cv-store", formData, {
  //     //   headers: { "Content-Type": "multipart/form-data" },
  //     // });
  //     // console.log(response?.data?.[0]?.message?.coverletter, "check response");
  //     // console.log(response?.data?.[0]?.message?.tailoredcv, "cover letter");
  //     // // console.log(
  //     // //   JSON.parse(response.data.message?.tailoredcv),
  //     // //   "tailored data"
  //     // // );
  //     // // Store only serializable data
  //     // dispatch(
  //     //   setData({
  //     //     coverLetter: response?.data?.[0]?.message?.coverletter,
  //     //     templates: response?.data?.[0]?.message?.tailoredcv,
  //     //     // followupEmail: response.data.followupEmail,
  //     //     fileInfo: fileData, // Store file metadata instead of the File object
  //     //   })
  //     // );
  //   } catch (err) {
  //     console.error("Generation error:", err);
  //     dispatch(setError(err.message));
  //     // dispatch(setData(null));
  //   }
  // };

  // const handleGenerate = () => {
  //   if (!jobDescription.trim()) {
  //     alert("Please enter a job description");
  //     return;
  //   }

  //   if (isModal && onComplete) {
  //     onComplete();
  //   } else {
  //     // Navigate to the Applications page with the job description and resume data
  //     navigate("/applications", {
  //       state: {
  //         jobDescription,
  //         resumeData,
  //       },
  //     });
  //   }
  // };

  const handleAnalyze = async () => {
    // if (!jobDescription.trim()) {
    //   message.warning("Please enter a job description");
    //   return;
    // }

    // setShowApplicationKit(true);
    dispatch(setLoading(true));
    dispatch(setIsAnalyze(true));

    try {
      // Create form data for API request

      const checkResumeType =
        initResumeType == "resume" && initCvFileType == "pdf" ? "file" : "text";
      const checkJDType =
        initjobDescriptionType == "upload" && initjdFileType == "pdf"
          ? "file"
          : "text";
      const type =
        checkResumeType == "text" && checkJDType == "text"
          ? 1
          : checkResumeType == "file" && checkJDType == "text"
          ? 2
          : checkResumeType == "file" && checkJDType == "file"
          ? 3
          : 4;
      const formData = new FormData();
      formData.append(
        "jobDescription",
        checkJDType == "file" ? OriginalJDFile : initjobDescription
      );
      if (initResumeType == "resume") {
        formData.append(
          "cv",
          checkResumeType == "file"
            ? originalFile
            : // : initResumeType == 'linkedin'
              // ? linkedinURL
              initextractedCVText
        );
        formData.append("type", type);
      } else if (initResumeType == "linkedin") {
        formData.append("linkedinurl", linkedinUrl);
        formData.append("type", checkJDType == "file" ? 2 : 1);
      }
      formData.append("userid", userid);
      formData.append("tone", toneDetails?.label);
      formData.append("cvType", cvType);
      if (companyName?.trim()) {
        formData.append("company", companyName.trim());
      }
      // const url = initResumeType == "linkedin" ? "cv-engine-li" : "Cvengine-V2";
      const url = initResumeType == "linkedin" ? "analyze-li" : "analyze";

      getAxios(url, "post", formData, true)
        .then((res) => {
          setLoading(false);
          dispatch(setShowAnalyzeScreenModal(true));
          dispatch(setIsAnalyze(false));

          // Track Reddit conversion for application kit creation
          trackRedditConversion("Lead", {
            email: userProfileInfo?.email,
            userId: userid,
          });

          // Track application analyzed (CV analysis completed)
          trackApplicationAnalyzed({
            userId: userid,
            email: userProfileInfo?.email,
            applicationId: res?.[0]?.application_id || Date.now().toString(),
            analysisType: "cv_analysis",
            atsScore: res?.[0]?.ats_score || res?.[0]?.score,
          });

          // Track onboarding completed (first application analyzed)
          trackFirstApplicationCompleted({
            userId: userid,
            email: userProfileInfo?.email,
            applicationId: res?.[0]?.application_id || Date.now().toString(),
            atsScore: res?.[0]?.ats_score || res?.[0]?.score,
          });

          getAxios("getprfile-v2", "post", { userid: userid }, false)
            .then((res) => {
              dispatch(setUserProfileInfo(res?.[0]?.Personal_info));
            })
            .catch((e) => {
              console.log(e);
            });
          setOriginalFile("");
          dispatch(setInitFile({}));
          dispatch(setAnalyzedData(res?.[0]));
          dispatch(setJobIsLoading(false));
          dispatch(setInitResumeType(""));
          dispatch(setInitCvFileType(""));
          dispatch(setInitextractedCVText(""));
          dispatch(setInitJobDescription(""));
          setInitextractedCVText("");
          dispatch(setInitJobDescriptionType("text"));
          // dispatch(setInitSelectedJdFile(null));
          setOriginalJDFile(null);
          refreshJob();
          getAxios("sub_user_details", "post", { userId: userid }, false)
            .then((res) => {
              dispatch(setSubscriptionDetails(res?.[0]));
            })
            .catch(console.log);
          onComplete();
        })
        .catch((e) => {
          dispatch(setShowAnalyzeScreenModal(false));
          setLoading(false);
          console.error("Generation error:", e);
          dispatch(setError(e.message));
          message.error("Error on generating tailored cv");
        });
    } catch (err) {
      console.error("Generation error:", err);
      dispatch(setError(err.message));
      dispatch(setLoading(true));
      dispatch(setIsAnalyze(true));

      // dispatch(setData(null));
    }
  };

  const handleFileChange = (event, type) => {
    const selectedFile = event.target.files[0];

    if (!selectedFile) return;
    // dispatch(setInitSelectedJdFile(extractFileMeta(selectedFile)));
    setOriginalJDFile(selectedFile);
    // dispatch(setInitSelectedJdFile(selectedFile));

    // Check if file is a Word document
    if (
      selectedFile.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      dispatch(setInitJdFileType("docx"));
      // Read file as ArrayBuffer
      const reader = new FileReader();
      reader.readAsArrayBuffer(selectedFile);

      reader.onload = (event) => {
        const arrayBuffer = event.target.result;

        // Extract text using Mammoth.js
        Mammoth.extractRawText({ arrayBuffer })
          .then((result) => {
            dispatch(setInitJobDescription(result.value));
          })
          .catch((error) => {
            console.error("Error extracting text:", error);
          });
      };
    } else {
      dispatch(setInitJdFileType("pdf"));
      dispatch(setInitJobDescription(""));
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

    // dispatch(setInitSelectedJdFile(extractFileMeta(droppedFile)));
    setOriginalFile(droppedFile);
    extractTextFromFile(droppedFile);
  };

  const extractTextFromFile = (file) => {
    if (
      file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      dispatch(setInitJdFileType("docx"));
      const reader = new FileReader();
      reader.readAsArrayBuffer(file);
      reader.onload = (event) => {
        const arrayBuffer = event.target.result;
        Mammoth.extractRawText({ arrayBuffer })
          .then((result) => dispatch(setInitJobDescription(result.value)))
          .catch((error) => console.error("Error extracting text:", error));
      };
    } else {
      dispatch(setInitJdFileType("pdf"));
      dispatch(setInitJobDescription(""));
    }
  };

  const checkJdData =
    initjobDescriptionType == "upload" && initjdFileType == "pdf"
      ? !OriginalJDFile
      : !initjobDescription?.trim();
  // const checkCvData =
  //   resumeType == "upload" && cvFileType == "pdf"
  //     ? !file
  //     : resumeType == "linkedin"
  //     ? !linkedinURL?.trim()
  //     : !extractedCVText?.trim();
  const checkCvData =
    initResumeType == "resume" && initCvFileType === "pdf"
      ? !originalFile
      : initResumeType === "linkedin"
      ? !linkedinUrl?.trim()
      : !initextractedCVText?.trim();

  console.log(
    initResumeType === "linkedin",
    !linkedinUrl?.trim(),
    linkedinUrl,
    !initextractedCVText?.trim(),
    "check cv data"
  );

  const getFileExtension = (filename) => {
    return filename?.split(".").pop().toUpperCase();
  };

  const onChangeTone = (details, value) => {
    console.log(details, value, "value");
    setTone(value);
    setToneDetails(details);
  };

  const modalContent = (
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl px-8 py-4 z-10 max-h-[95vh] overflow-y-auto scrollbar-hide">
      <h1 className="text-2xl font-bold text-gray-900 text-center">
        Let's Tailor Your Application for the Perfect Job!
      </h1>

      {/* Progress Steps */}
      {isModal && (
        <div className="flex items-center justify-center my-6 gap-4">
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
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-semibold">
              ✓
            </div>
            <div className="text-sm font-medium text-gray-900 mt-2 whitespace-nowrap">
              Profile
            </div>
          </div>
          <div className="w-20 h-[1px] bg-gray-300"></div>
          <div
            className={`flex flex-col items-center ${
              currentStep >= 1 ? "opacity-100" : "opacity-50"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                currentStep === 1
                  ? "bg-blue-500 text-white"
                  : currentStep === 2
                  ? "bg-green-500 text-white"
                  : "bg-gray-300 text-gray-600"
              }`}
            >
              {currentStep === 2 ? "✓" : "3"}
            </div>
            <div className="text-sm font-medium text-gray-900 mt-2 whitespace-nowrap">
              Details
            </div>
          </div>
          <div className="w-20 h-[1px] bg-gray-300"></div>
          <div
            className={`flex flex-col items-center ${
              currentStep === 2 ? "opacity-100" : "opacity-50"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                currentStep === 2
                  ? "bg-blue-500 text-white"
                  : "bg-gray-300 text-gray-600"
              }`}
            >
              4
            </div>
            <div className="text-sm font-medium text-gray-900 mt-2 whitespace-nowrap">
              Style
            </div>
          </div>
        </div>
      )}

      {console.log(initResumeType, "check init resume type")}

      {currentStep === 1 && (
        <>
          {/* Resume Preview Section */}
          {initResumeType == "resume" && resumeData && (
            <div className="mt-2 border border-gray-200 rounded-lg px-4 py-2">
              <div className="flex items-start">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <FileIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <h3 className="font-medium text-gray-900">Uploaded Resume</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {resumeData.name}
                  </p>
                  {/* <div className="mt-2 text-xs text-gray-500 flex items-center">
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
              Ready for tailoring
            </div> */}
                </div>
              </div>
            </div>
          )}

          {/* LinkedIn URL Preview Section */}
          {initResumeType == "linkedin" && linkedinUrl && (
            <div className="mt-4 border border-gray-200 rounded-lg p-4">
              <div className="flex items-start">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <LinkedinIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <h3 className="font-medium text-gray-900">
                    Connected LinkedIn Profile
                  </h3>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-500 mt-1 underline break-all"
                  >
                    {linkedinUrl}
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Job Description Input */}
          <div className="flex space-x-2 mt-4">
            <button
              className={`px-4 py-1 text-sm rounded-md border-2 ${
                initjobDescriptionType === "text"
                  ? "text-primarybtn border-primarybtn"
                  : "bg-gray-200"
              }`}
              onClick={() => handleJobDescriptionType("text")}
            >
              Enter Text
            </button>
            <button
              className={`px-4 py-1 text-sm rounded-md border-2 ${
                initjobDescriptionType === "upload"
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
          <div className="mt-2">
            {initjobDescriptionType === "text" && (
              <div>
                <label
                  htmlFor="jobDescription"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Enter the job description so we can customize your application
                  kit for a better match
                </label>
                <textarea
                  id="jobDescription"
                  rows={6}
                  className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  placeholder="Paste the job description or key job requirements here...
"
                  value={initjobDescription}
                  onChange={(e) =>
                    dispatch(setInitJobDescription(e.target.value))
                  }
                />
              </div>
            )}
            {initjobDescriptionType === "upload" && (
              <div
                data-drop-target="jd"
                className={`mt-3  bg-primarybtn rounded-lg p-6 cursor-pointer text-center transition 
                              ${
                                isDraggingJD
                                  ? " bg-primarybtn bg-primarybtn"
                                  : "border-gray-300 hover:border-primarybtn"
                              }
                              ${OriginalJDFile ? "border-primarybtn" : ""}`}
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
                    OriginalJDFile ? "text-white" : "text-white"
                  }`}
                />

                <p className="mt-2 text-sm text-white text-center">
                  Drag & Drop your Job Description or <b>Click to Upload</b>
                  <br />
                  <span className="text-xs">
                    (Supports PDF or DOCX, Max 2MB)
                  </span>
                </p>
              </div>
            )}
            {initjobDescriptionType === "linkedin" && (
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
                value={initjobDescription}
                onChange={(e) =>
                  dispatch(setInitJobDescription(e.target.value))
                }
              />
            )}
          </div>
          {OriginalJDFile && (
            <div className="mb-6 mt-6">
              <h3 className="text-lg font-semibold mb-3">Uploaded JD</h3>
              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <FileIcon className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-3">
                    <p className="font-medium text-gray-900">
                      {OriginalJDFile.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {getFileExtension(OriginalJDFile.name)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    // dispatch(setInitSelectedJdFile(null));
                    setOriginalJDFile(null);
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2Icon className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}

          {/* Company Name Input */}
          <div className="mt-4">
            <div className="flex items-center gap-3 mb-2">
              {/* <div className="w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-semibold flex-shrink-0">
            1
          </div> */}
              <label
                htmlFor="companyName"
                className="block text-sm font-medium text-gray-900"
              >
                Company Name <span className="text-gray-500">(Optional)</span>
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
              Helps us personalize your materials for this specific company
            </p>
          </div>
        </>
      )}

      {currentStep === 2 && (
        <div className="mt-6">
          <ApplicationStyleStep
            cvType={cvType}
            setCvType={setCvType}
            tone={tone}
            onChangeTone={onChangeTone}
          />
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-6 flex justify-between items-center">
        {currentStep === 1 ? (
          <>
            <button
              onClick={handleGoBack}
              className="flex items-center text-gray-600 hover:text-gray-900 font-medium"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-1" />
              Back
            </button>
            <button
              onClick={handleNext}
              disabled={checkJdData || checkCvData}
              className={`
                flex items-center px-6 py-3 rounded-lg font-medium
                ${
                  !checkJdData && !checkCvData
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }
              `}
            >
              Continue
              <ArrowRightIcon className="ml-2 h-5 w-5" />
            </button>
          </>
        ) : (
          <>
            <button
              onClick={handleBack}
              className="flex items-center text-gray-600 hover:text-gray-900 font-medium"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-1" />
              Back
            </button>
            {console.log(checkJdData, checkCvData, "check onclick condition")}
            <button
              onClick={handleAnalyze}
              className="flex items-center px-6 py-3 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700"
            >
              Analyze to Generate Application
              <ArrowRightIcon className="ml-2 h-5 w-5" />
            </button>
          </>
        )}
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
    <div className="fixed inset-0 flex items-center justify-center bg-gray-100 bg-opacity-75">
      {modalContent}
      {/* <ApplicationKitModal
        isOpen={showApplicationKit}
        onClose={handleApplicationKitClose}
      /> */}
    </div>
  );
}

export default CreateApplicationKit;
