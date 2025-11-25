import React, { useState, useRef, Fragment } from "react";
import {
  FileIcon,
  LinkedinIcon,
  Trash2Icon,
  ArrowRightIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import * as Mammoth from "mammoth";
import { getAxios } from "../../api/axiosInstance";
import { Dialog, Transition } from "@headlessui/react";
import {
  setInitCvFileType,
  setInitextractedCVText,
  setInitFile,
  setInitProfileInfo,
  setInitResumeType,
  setProfileInfo,
} from "../store/slices/resumeSlice";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "js-cookie";
import { message } from "antd";
import { SparklesIcon } from "@heroicons/react/24/solid";

function UploadScreen({
  isModal = false,
  onNext = null,
  originalFile,
  setOriginalFile,
  linkedinUrl,
  setLinkedinUrl,
}) {
  // const [uploadMethod, setUploadMethod] = useState("resume"); // Default to resume selected
  const [linkedinUrlError, setLinkedinUrlError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState("");
  const dispatch = useDispatch();
  const { initCvFileType, initextractedCVText, initFile, initResumeType } =
    useSelector((state) => state.resume);
  const userid = Cookies.get("userid");

  // Handle file selection
  const handleFileChange = (e) => {
    console.log("handle change called");
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      validateAndSetFile(selectedFile);
    }
  };

  // Validate file type and size
  const validateAndSetFile = (selectedFile) => {
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    const maxSize = 2 * 1024 * 1024; // 2MB

    if (!validTypes.includes(selectedFile.type)) {
      message.warning("Please upload a PDF or DOCX file only.");
      return;
    }

    if (selectedFile.size > maxSize) {
      message.warning("File size must be less than 2MB.");
      return;
    }
    if (
      selectedFile.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      dispatch(setInitCvFileType("docx"));
      // Read file as ArrayBuffer
      const reader = new FileReader();
      reader.readAsArrayBuffer(selectedFile);

      reader.onload = (event) => {
        const arrayBuffer = event.target.result;

        // Extract text using Mammoth.js
        Mammoth.extractRawText({ arrayBuffer })
          .then((result) => {
            dispatch(setInitextractedCVText(result.value));
          })
          .catch((error) => {
            console.error("Error extracting text:", error);
          });
      };
    } else {
      dispatch(setInitCvFileType("pdf"));
      dispatch(setInitextractedCVText(""));
    }
    // dispatch(setInitFile(selectedFile));
    setOriginalFile(selectedFile);
    dispatch(
      setInitFile({
        name: selectedFile.name,
        size: selectedFile.size,
        type: selectedFile.type,
        lastModified: selectedFile.lastModified,
      })
    );
    // setUploadMethod("resume");
    dispatch(setInitResumeType("resume"));
  };

  // Handle drag events
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      validateAndSetFile(droppedFile);
    }
  };

  // Handle LinkedIn URL input
  const handleLinkedinChange = (e) => {
    const url = e.target.value;
    setLinkedinUrl(url);

    if (url && !isValidLinkedinUrl(url)) {
      setLinkedinUrlError("Please enter a valid LinkedIn profile");
    } else {
      setLinkedinUrlError("");
    }
  };

  // Validate LinkedIn URL
  const isValidLinkedinUrl = (url) => {
    const linkedinRegex =
      /^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[\w-]+\/?$/;
    return linkedinRegex.test(url);
  };

  // Handle LinkedIn button click
  const handleLinkedinClick = () => {
    // setUploadMethod("linkedin");
    dispatch(setInitResumeType("linkedin"));
    dispatch(setInitFile({}));
    setOriginalFile(null);
    setIsError("");
  };

  // Handle Resume upload button click
  const handleResumeClick = () => {
    // setUploadMethod("resume");
    setIsError("");
    dispatch(setInitResumeType("resume"));
    // if (!initFile) {
    //   fileInputRef.current?.click();
    // }
    if (fileInputRef.current) {
      fileInputRef.current.value = null; // 👈 key line (already used in delete, but also use here!)
      fileInputRef.current.click();
    }
  };

  // Handle file deletion
  const handleDeleteFile = (e) => {
    e.stopPropagation();
    dispatch(setInitFile({}));
    setOriginalFile(null);

    // Clear the input value so re-upload triggers onChange again
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  };

  // Handle Next button click
  const handleNext = () => {
    setIsError("");
    if (initResumeType === "resume" && initFile) {
      const formData = new FormData();
      const type = initCvFileType == "pdf" ? 2 : 1;
      formData.append(
        "cv",
        initCvFileType == "pdf" ? originalFile : initextractedCVText
      );
      formData.append("new", true);
      formData.append("type", type);
      formData.append("userid", userid);
      setIsLoading(true);
      getAxios("profile-store-v2", "post", formData, true)
        .then(async (res) => {
          // console.log(res?.[0]?.profile, "check res");
          dispatch(setProfileInfo(res?.[0]?.profile));
          dispatch(setInitProfileInfo(res?.[0]?.profile));
          setIsLoading(false);
          onNext();
        })
        .catch((err) => {
          console.log(err?.response?.data?.message, "error in upload screen");
          setIsError(
            err?.response?.data?.message ||
              "There is an issue in processing your cv, please try again"
          );
          setIsLoading(false);
        });
    } else if (
      initResumeType === "linkedin" &&
      linkedinUrl &&
      !linkedinUrlError
    ) {
      const formData = new FormData();
      formData.append("linkedinurl", linkedinUrl);
      formData.append("new", true);
      formData.append("userid", userid);
      setIsLoading(true);
      getAxios("profile-store-li", "post", formData, true)
        .then(async (res) => {
          // console.log(res?.[0]?.profile, "check res");
          dispatch(setProfileInfo(res?.[0]?.profile));
          setIsLoading(false);
          onNext();
        })
        .catch((err) => {
          console.log(err?.response?.data?.message, "error in upload screen");
          setIsError(
            err?.response?.data?.message ||
              "There is an issue in processing your cv, please try again"
          );
          setIsLoading(false);
        });
    }
  };

  // Handle Close button click
  const handleClose = () => {
    navigate(-1); // Go back to previous page
  };

  // Check if Next button should be enabled
  const isNextEnabled =
    (initResumeType === "resume" && initFile && originalFile) ||
    (initResumeType === "linkedin" && linkedinUrl && !linkedinUrlError);

  // Get file extension
  const getFileExtension = (filename) => {
    return filename?.split(".").pop().toUpperCase();
  };
  console.log(isError, "check is error");
  const modalContent = (
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl px-8 py-4 z-10 max-h-[95vh] overflow-y-auto scrollbar-hide">
      <h1 className="text-2xl font-bold text-gray-900 text-center">
        Upload your current resume to get started
      </h1>
      <p className="text-gray-600 text-center mt-2 mb-6">
        Let AI analyze your resume and auto-fill your details in seconds.
      </p>

      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-6 gap-4">
        <div className="flex flex-col items-center">
          <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
            1
          </div>
          <div className="text-sm font-medium text-gray-900 mt-2 whitespace-nowrap">
            Resume
          </div>
        </div>
        <div className="w-20 h-[1px] bg-gray-300"></div>
        <div className="flex flex-col items-center opacity-50">
          <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center font-semibold">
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

      {/* Upload Options */}
      <div className="grid grid-cols-1 sm:grid-cols-1 gap-4 mb-4">
        {/* Resume Upload Button */}
        <div
          className={`
            border rounded-lg overflow-hidden cursor-pointer transition-all
            ${
              initResumeType === "resume"
                ? "border-blue-500 ring-2 ring-blue-200"
                : "border-gray-200 hover:border-gray-300"
            }
            ${isDragging ? "border-blue-500 bg-blue-50" : ""}
          `}
          onClick={handleResumeClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div
            className={`p-6 flex flex-col items-center justify-center ${
              initResumeType === "resume"
                ? "bg-blue-500 text-white"
                : "bg-white text-gray-700"
            }`}
          >
            <FileIcon size={36} />
            <div className="mt-3 text-center">
              <p className="font-semibold">
                Drag & Drop or Click to Upload Your Resume (Supports PDF or
                DOCX, Max 2MB)
              </p>
              <p
                className={`text-sm ${
                  initResumeType === "resume"
                    ? "text-blue-100"
                    : "text-gray-500"
                }`}
              >
                (PDF or DOCX, Max 2MB)
              </p>
            </div>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.docx"
            className="hidden"
          />
        </div>

        {/* LinkedIn Button */}
        {/* <div
          className={`
            border rounded-lg overflow-hidden cursor-pointer transition-all
            ${
              initResumeType === "linkedin"
                ? "border-blue-500 ring-2 ring-blue-200 bg-blue-500 text-white"
                : "border-gray-200 hover:border-gray-300 bg-white"
            }
          `}
          disabled={true}
          onClick={handleLinkedinClick}
        >
          <div className="p-6 flex flex-col items-center justify-center">
            <LinkedinIcon
              size={36}
              className={
                initResumeType === "linkedin" ? "text-white" : "text-[#0077b5]"
              }
            />
            <div className="mt-3 text-center">
              <p className="font-semibold">Connect LinkedIn</p>
            </div>
            <p className="text-xs mt-1">
              ( Find your LinkedIn public profile URL )
            </p>
          </div>
        </div> */}
      </div>

      {/* LinkedIn URL Input */}
      {initResumeType === "linkedin" && (
        <div className="mb-6">
          <input
            type="text"
            value={linkedinUrl}
            onChange={handleLinkedinChange}
            placeholder="Enter your LinkedIn profile URL"
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              linkedinUrlError ? "border-red-500" : "border-gray-300"
            }`}
          />

          {linkedinUrlError && (
            <p className="mt-1 text-sm text-red-500">{linkedinUrlError}</p>
          )}
        </div>
      )}
      {console.log(originalFile, "original file")}
      {/* Uploaded File Display */}
      {initFile != null && originalFile && initResumeType === "resume"
        ? Object.keys(initFile)?.length != 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">Uploaded File</h3>
              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <FileIcon className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-3">
                    <p className="font-medium text-gray-900">{initFile.name}</p>
                    <p className="text-sm text-gray-500">
                      {getFileExtension(initFile.name)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleDeleteFile}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2Icon className="h-5 w-5" />
                </button>
              </div>
            </div>
          )
        : ""}

      {isError && (
        <div className="mt-4 text-center">
          <p className="text-red-600 text-sm font-medium">{isError}</p>
        </div>
      )}
      <Transition.Root show={isLoading} as={Fragment} onClose={() => {}}>
        <Dialog
          as="div"
          className="relative z-50"
          // onClose={() => setAnalyzingOpen(false)}
        >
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

          <div className="fixed inset-0 z-10 overflow-y-auto flex items-center justify-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-6 py-8 text-center shadow-xl transition-all sm:w-full sm:max-w-md sm:min-h-[250px] sm:max-h-[500px]">
                <div className="flex flex-col items-center">
                  <div className="relative flex items-center justify-center mb-4">
                    <SparklesIcon className="w-10 h-10 text-primarybtn animate-blink" />
                  </div>

                  <h3 className="text-xl font-semibold pb-4 text-black">
                    Generating Your ApplyGenius.ai Profile
                  </h3>
                  <p className="mt-2 text-black text-sm">
                    We’re analyzing your resume to create a personalized,
                    job-ready profile. <br />
                    Hang tight — this usually takes about <b>30 seconds</b>.
                  </p>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
      {/* Action Buttons */}
      <div className="flex justify-between mt-4">
        <button
          onClick={isModal ? null : handleClose}
          className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          style={{ visibility: isModal ? "hidden" : "visible" }}
        >
          Close
        </button>
        <button
          onClick={handleNext}
          disabled={!isNextEnabled}
          className={`
            px-6 py-2 rounded-lg font-medium flex items-center
            ${
              isNextEnabled
                ? "bg-blue-500 text-white hover:bg-blue-600"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }
          `}
        >
          Next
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

export default UploadScreen;
