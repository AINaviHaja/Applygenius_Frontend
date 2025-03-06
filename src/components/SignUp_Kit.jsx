import React, { useState, useRef, Fragment } from "react";
import {
  FileIcon,
  LinkedinIcon,
  Trash2Icon,
  ArrowRightIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Dialog, Transition } from "@headlessui/react";
import { useDispatch, useSelector } from "react-redux";
import { setShowSignUpKit } from "../store/slices/resumeSlice";
import { message } from "antd";

function SignUp_Kit() {
  const [uploadMethod, setUploadMethod] = useState("resume"); // Default to resume selected
  const [file, setFile] = useState(null);
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [linkedinUrlError, setLinkedinUrlError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const { showSignUpKit } = useSelector((state) => state.resume);
  const dispatch = useDispatch();

  // Handle file selection
  const handleFileChange = (e) => {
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
      mess("Please upload a PDF or DOCX file only.");
      return;
    }

    if (selectedFile.size > maxSize) {
      message.warning("File size must be less than 2MB.");
      return;
    }

    setFile(selectedFile);
    setUploadMethod("resume");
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
      setLinkedinUrlError("Please enter a valid LinkedIn URL");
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
    setUploadMethod("linkedin");
  };

  // Handle Resume upload button click
  const handleResumeClick = () => {
    setUploadMethod("resume");
    if (!file) {
      fileInputRef.current?.click();
    }
  };

  // Handle file deletion
  const handleDeleteFile = (e) => {
    e.stopPropagation(); // Prevent triggering the parent div's click event
    setFile(null);
  };

  // Handle Next button click
  const handleNext = () => {
    if (uploadMethod === "resume" && file) {
      // Process file upload
      // console.log("Uploading file:", file);
      navigate("/job-profile"); // Navigate to next step
    } else if (
      uploadMethod === "linkedin" &&
      linkedinUrl &&
      !linkedinUrlError
    ) {
      // Process LinkedIn URL
      // console.log("LinkedIn URL:", linkedinUrl);
      navigate("/job-profile"); // Navigate to next step
    }
  };

  // Handle Close button click
  const handleClose = () => {
    dispatch(setShowSignUpKit(false));
  };

  // Check if Next button should be enabled
  const isNextEnabled =
    (uploadMethod === "resume" && file) ||
    (uploadMethod === "linkedin" && linkedinUrl && !linkedinUrlError);

  // Get file extension
  const getFileExtension = (filename) => {
    return filename.split(".").pop().toUpperCase();
  };

  return (
    <Transition.Root show={showSignUpKit} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={() => {}}>
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        <div className="fixed inset-0 z-10 overflow-y-auto">
          <Transition.Child
            as={Fragment}
            enter="transform transition ease-out duration-300"
            enterFrom="translate-y-4 opacity-0"
            enterTo="translate-y-0 opacity-100"
            leave="transform transition ease-in duration-200"
            leaveFrom="translate-y-0 opacity-100"
            leaveTo="translate-y-4 opacity-0"
          >
            <Dialog.Panel className="bg-white">
              <div className="fixed inset-0 flex items-center justify-center">
                {/* Modal content */}
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8 z-10">
                  <h1 className="text-2xl font-bold text-gray-900 text-center">
                    Load your data to kick things off
                  </h1>
                  <p className="text-gray-600 text-center mt-2 mb-8">
                    Choose the latest and most accurate source to auto-fill your
                    information.
                  </p>

                  {/* Progress Steps */}
                  <div className="flex items-center justify-center mb-8">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
                        1
                      </div>
                      <div className="text-sm font-medium text-gray-900 mt-2">
                        Import data
                      </div>
                    </div>
                    <div className="w-24 h-[1px] bg-gray-300 mx-2"></div>
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-semibold">
                        2
                      </div>
                      <div className="text-sm font-medium text-gray-500 mt-2">
                        Job Profile
                      </div>
                    </div>
                    <div className="w-24 h-[1px] bg-gray-300 mx-2"></div>
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-semibold">
                        3
                      </div>
                      <div className="text-sm font-medium text-gray-500 mt-2">
                        Application Kit
                      </div>
                    </div>
                  </div>

                  {/* Upload Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                    {/* Resume Upload Button */}
                    <div
                      className={`
              border rounded-lg overflow-hidden cursor-pointer transition-all
              ${
                uploadMethod === "resume"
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
                          uploadMethod === "resume"
                            ? "bg-blue-500 text-white"
                            : "bg-white text-gray-700"
                        }`}
                      >
                        <FileIcon size={36} />
                        <div className="mt-3 text-center">
                          <p className="font-semibold">Upload Your Resume</p>
                          <p
                            className={`text-sm ${
                              uploadMethod === "resume"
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
                    <div
                      className={`
              border rounded-lg overflow-hidden cursor-pointer transition-all
              ${
                uploadMethod === "linkedin"
                  ? "border-blue-500 ring-2 ring-blue-200"
                  : "border-gray-200 hover:border-gray-300"
              }
            `}
                      onClick={handleLinkedinClick}
                    >
                      <div
                        className={`p-6 flex flex-col items-center justify-center ${
                          uploadMethod === "linkedin"
                            ? "bg-blue-500 text-white"
                            : "bg-white"
                        }`}
                      >
                        <LinkedinIcon
                          size={36}
                          className={
                            uploadMethod === "linkedin"
                              ? "text-white"
                              : "text-[#0077b5]"
                          }
                        />
                        <div className="mt-3 text-center">
                          <p className="font-semibold">Connect LinkedIn</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* LinkedIn URL Input */}
                  {uploadMethod === "linkedin" && (
                    <div className="mb-6">
                      <input
                        type="text"
                        value={linkedinUrl}
                        onChange={handleLinkedinChange}
                        placeholder="Enter your LinkedIn profile URL"
                        className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          linkedinUrlError
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                      />
                      {linkedinUrlError && (
                        <p className="mt-1 text-sm text-red-500">
                          {linkedinUrlError}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Uploaded File Display */}
                  {file && (
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold mb-3">
                        Uploaded File
                      </h3>
                      <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="bg-green-100 p-2 rounded-lg">
                            <FileIcon className="h-6 w-6 text-green-600" />
                          </div>
                          <div className="ml-3">
                            <p className="font-medium text-gray-900">
                              {file.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {getFileExtension(file.name)}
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
                  )}

                  {/* Action Buttons */}
                  <div className="flex justify-between mt-8">
                    <button
                      onClick={handleClose}
                      className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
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
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

export default SignUp_Kit;
