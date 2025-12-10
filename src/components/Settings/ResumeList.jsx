import { useState, Fragment, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FileIcon, LinkedinIcon, SparklesIcon, Trash2Icon } from "lucide-react";
import { FileOutlined, LoadingOutlined } from "@ant-design/icons";
import { Dialog, Transition } from "@headlessui/react";
import { message, Tooltip } from "antd";
import { getAxios } from "../../../api/axiosInstance";
import Cookies from "js-cookie";
import { useDispatch, useSelector } from "react-redux";
import Mammoth from "mammoth";
import checkPerformAction from "../checkPerformAction";
import { setShowPricing } from "../../store/slices/subscriptionSlice";
import { LockClosedIcon } from "@heroicons/react/24/outline";

function ResumeList() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [filetype, setFiletype] = useState("");
  const [isError, setIsError] = useState("");
  const [selectedType, setSelectedType] = useState(null); // 'resume' or 'linkedin'
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [linkedinUrlError, setLinkedinUrlError] = useState("");
  const { planDetails } = useSelector((state) => state.landing);
  const { subscriptionDetails } = useSelector((state) => state.subscription);
  const { jobData } = useSelector((state) => state.applicationKit);
  const dispatch = useDispatch();

  const fileInputRef = useRef(null);

  const userid = Cookies.get("userid");
  const { userProfileInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    let mounted = true;

    if (mounted) {
      fetchResumes();
    }

    return () => {
      mounted = false;
    };
  }, []); // Only run once on mount

  const fetchResumes = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getAxios(
        "getprfile-v2",
        "post",
        { userid },
        false
      );
      const data = response?.[0] || [];
      setResumes(
        Object.keys(data.ALL_CV[0]).length > 0
          ? data.ALL_CV.map((resume) => ({
              name:
                resume.firstName + "" + resume.lastName || "Untitled Resume",
              isPrimary: resume.isPrimary || false,
              id: resume._id,
            }))
          : []
      );
    } catch (err) {
      setError("Failed to fetch resumes. Please try again later.");
      message.error("Error loading resumes");
    } finally {
      setIsLoading(false);
    }
  };

  const validateFile = (file) => {
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    const maxSize = 2 * 1024 * 1024; // 2MB

    if (!validTypes.includes(file.type)) {
      message.error("Please upload only PDF or DOCX files");
      return false;
    }

    if (file.size > maxSize) {
      message.error("File size must be less than 2MB");
      return false;
    }
    setFiletype(file.type);
    return true;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && validateFile(file)) {
      setSelectedFile(file);
      handleUpload(file);
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file && validateFile(file)) {
      setSelectedFile(file);
      handleUpload(file);
    }
  };

  const makePrimary = async (resume) => {
    try {
      await getAxios(
        "setPrimary-v2",
        "patch",
        {
          userid,
          Cv_id: resume.id,
        },
        false
      );
      message.success("Primary resume updated successfully");
      fetchResumes();
    } catch (err) {
      message.error("Failed to update primary resume");
    }
  };

  const handleUpload = async (file) => {
    setIsError("");
    setIsUploading(true);
    setUploadError(null);
    setUploadProgress(0);

    const fileType = file.type;

    if (fileType.includes("pdf")) {
      // 📌 If it's a PDF, upload it directly
      const formData = new FormData();
      formData.append("cv", file);
      formData.append("type", 2); // PDF Type
      formData.append("userid", userid);
      formData.append("new", false);

      try {
        await getAxios("profile-store-v2", "post", formData, true);
        fetchResumes();
        setUploadModalOpen(false);
        setIsUploading(false);
        setSelectedFile(null);
        setFiletype("");
        message.success("Resume uploaded successfully");
      } catch (error) {
        setUploadError("Failed to upload resume. Please try again.");
        // message.error("Failed to upload resume");
        setIsUploading(false);
        setIsError(
          error?.response?.data?.message ||
            "There is an issue in processing your cv, please try again"
        );
      }
    }
    // if (fileType.includes("word") || file.name.endsWith(".docx"))
    else {
      // 📌 If it's a DOCX file, extract text using Mammoth
      try {
        const reader = new FileReader();
        reader.readAsArrayBuffer(file);

        reader.onload = async (event) => {
          const arrayBuffer = event.target.result;

          Mammoth.extractRawText({ arrayBuffer })
            .then(async (result) => {
              const extractedText = result.value.trim(); // Get extracted text

              if (!extractedText) {
                throw new Error("Could not extract text from the file.");
              }

              // 📌 Send extracted text instead of file
              const data = {
                cv: extractedText,
                userid: userid,
                type: 1, // DOCX Type
                new: false,
              };

              await getAxios("profile-store-v2", "post", data, true).then(
                (res) => {
                  fetchResumes();
                  setUploadModalOpen(false);
                  setIsUploading(false);
                  setSelectedFile(null);
                  setFiletype("");
                  message.success("Resume uploaded successfully");
                }
              );
            })
            .catch((error) => {
              throw error;
            });
        };
      } catch (error) {
        setUploadError("Failed to extract text. Please try again.");
        // message.error("Failed to extract text from DOCX");
        setIsError("Failed to extract text. Please try again.");
        setIsUploading(false);
      }
    }
    // else {
    //   setUploadError("Unsupported file format. Please upload a PDF or DOCX.");
    //   message.error("Unsupported file format");
    //   setIsUploading(false);
    // }
  };

  if (isLoading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center min-h-[200px]">
          <LoadingOutlined className="text-4xl text-primarybtn" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center min-h-[200px] text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={fetchResumes}
            className="px-4 py-2 bg-primarybtn text-white rounded-lg hover:bg-primarybtn/90"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const handleLinkedinSubmit = async (url) => {
    setIsError("");
    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append("linkedinurl", url);
    formData.append("userid", userid);
    formData.append("new", false);

    try {
      await getAxios("profile-store-li", "post", formData, true);
      fetchResumes();
      setUploadModalOpen(false);
      setIsUploading(false);
      setLinkedinUrl("");
      setSelectedType("resume");
      message.success("LinkedIn profile submitted successfully");
      setIsError("");
    } catch (error) {
      setUploadError("Failed to process LinkedIn URL. Please try again.");
      // message.error("Failed to process LinkedIn URL");
      setIsUploading(false);
      setIsError(
        error?.response?.data?.message ||
          "There was an issue with your LinkedIn URL. Please try again."
      );
    }
  };

  const validateAndSubmitLinkedin = () => {
    const trimmed = linkedinUrl.trim();
    const isValid =
      /^((https?:\/\/)?(www\.)?)?linkedin\.com\/in\/[a-zA-Z0-9-_%]+\/?$/.test(
        trimmed
      );

    if (!isValid) {
      setLinkedinUrlError("Please enter a valid LinkedIn URL");
      return false;
    }

    setLinkedinUrlError("");
    handleLinkedinSubmit(trimmed); // Call your async submission
    return true;
  };

  const canCreate = checkPerformAction(
    planDetails,
    subscriptionDetails,
    "create",
    resumes.length || 0
  );

  const handleClose = () => {
    setUploadModalOpen(false);
    setLinkedinUrlError("");
    setLinkedinUrl("");
    setSelectedType("resume");
    setIsError("");
  };
  // console.log(subscriptionDetails, "subscription details");
  return (
    <div className="">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
        <h2 className="text-md font-semibold text-gray-800 flex items-center">
          <FileOutlined className="mr-2 text-gray-800 text-lg" /> Base Resumes
        </h2>
      </div>

      <hr className="border-t border-gray-300 mb-6" />
      {resumes.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">
            No resumes found. Upload your first resume to get started!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:gap-6">
          {resumes?.map((resume, index) => (
            <div
              key={index}
              className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 sm:p-5 bg-[#f8f8f8] rounded-xl shadow-sm"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
                <span className="text-base sm:text-md text-gray-900 font-medium break-all">
                  {resume.name}
                </span>
                {resume.isPrimary && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primarybtn text-white">
                    Primary
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-4 w-full sm:w-auto justify-start sm:justify-end mt-3 sm:mt-0">
                {!resume.isPrimary && (
                  <button
                    onClick={() => makePrimary(resume)}
                    className="text-sm font-medium text-gray-700 hover:text-primarybtn transition-colors duration-200 whitespace-nowrap"
                  >
                    Make Primary
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        {canCreate && (
          <button
            onClick={() => setUploadModalOpen(true)}
            className="px-6 py-3 text-white bg-primarybtn rounded-full shadow-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            + Add New Resume
          </button>
        )}
        {!canCreate && (
          <Tooltip
            style={{
              backgroundColor: "#fff",
              color: "#28A745",
              fontWeight: 500,
              borderRadius: "8px",
            }}
            title="Unlock Pro: Get AI-optimized CVs, tailored cover letters, ATS tools, career coaching, priority support, and exclusive job-hunting bonuses."
            placement="top"
          >
            <button
              className="flex items-center justify-center px-4 py-2 rounded-full  text-sm font-medium bg-[#28A745] hover:bg-[#28A745] text-white"
              onClick={() => {
                navigate("/pricing");
              }}
            >
              <>
                <LockClosedIcon className="h-5 w-5 mr-2 text-white" />
                Upgrade
              </>
            </button>
          </Tooltip>
        )}
      </div>

      <Transition.Root show={uploadModalOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => !isUploading && setUploadModalOpen(false)}
        >
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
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
              <Dialog.Panel className="relative transform overflow-hidden rounded-2xl bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all w-full max-w-lg mx-4 sm:p-6">
                <div>
                  {!isUploading && (
                    <div className="text-center">
                      <Dialog.Title
                        as="h3"
                        className="text-xl font-semibold leading-6 text-gray-900 mb-2"
                      >
                        Upload your current resume to get started
                      </Dialog.Title>
                      <p className="text-sm text-gray-500">
                        Let AI analyze your resume and auto-fill your details in
                        seconds.
                      </p>
                    </div>
                  )}

                  {isUploading ? (
                    <div className="flex flex-col items-center py-12">
                      <SparklesIcon className="w-10 h-10 text-primarybtn animate-blink" />
                      <h3 className="text-xl font-semibold pb-4 text-black">
                        Processing Your Application...
                      </h3>
                      <p className="text-black text-sm text-center">
                        Our AI is crafting the perfect resume for you. <br />
                        Hang tight, this takes about <b>few seconds!</b>
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-1 gap-4 mt-6">
                        {/* Resume Upload Card */}
                        <div
                          onClick={() => {
                            setSelectedType("resume");
                            setLinkedinUrl("");
                            setLinkedinUrlError("");
                            fileInputRef.current?.click();
                          }}
                          className={`cursor-pointer border rounded-lg px-4 py-6 flex flex-col items-center justify-center text-center transition-all ${
                            selectedType === "resume"
                              ? "bg-blue-500 text-white border-blue-500"
                              : "bg-white text-gray-700 hover:border-gray-300"
                          }`}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                        >
                          <FileIcon className="w-6 h-6 mb-2" />
                          <p className="font-semibold text-sm">
                            Drag & Drop or Click to Upload Your Resume
                          </p>
                          <p className="text-xs mt-1">
                            (Supports PDF or DOCX, Max 2MB)
                          </p>
                          <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept=".pdf,.docx"
                            onChange={handleFileSelect}
                          />
                        </div>

                        {/* LinkedIn Option */}
                        {/* <div
                          onClick={() => {
                            setSelectedType("linkedin");
                            setInitFile({});
                            setOriginalFile(null);
                            fileInputRef.current.value = null;
                          }}
                          className={`cursor-pointer border rounded-lg px-4 py-6 flex flex-col items-center justify-center text-center transition-all ${
                            selectedType === "linkedin"
                              ? "bg-blue-500 text-white border-blue-500"
                              : "bg-white text-gray-700 hover:border-gray-300"
                          }`}
                        >
                          <LinkedinIcon className="w-6 h-6 mb-2" />
                          <p className="font-semibold text-sm">
                            Connect LinkedIn
                          </p>
                          <p className="text-xs mt-1">
                            ( Find your LinkedIn public profile URL )
                          </p>
                        </div> */}
                      </div>

                      {/* LinkedIn URL Input (Only if selected) */}
                      {selectedType === "linkedin" && (
                        <div className="w-full mt-4">
                          <input
                            type="text"
                            value={linkedinUrl}
                            onChange={(e) => {
                              setLinkedinUrl(e.target.value);
                              if (linkedinUrlError) setLinkedinUrlError(""); // Clear inline error
                            }}
                            // onBlur={validateAndSubmitLinkedin} // ✅ Fires after paste or tab out
                            // onKeyDown={(e) => {
                            //   if (e.key === "Enter") {
                            //     e.preventDefault(); // prevent accidental form submission
                            //     validateAndSubmitLinkedin(); // ✅ Submit on Enter
                            //   }
                            // }}
                            placeholder="Enter your LinkedIn profile URL"
                            className={`w-full p-2 rounded border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                              linkedinUrlError
                                ? "border-red-500"
                                : "border-gray-300"
                            }`}
                          />
                          {linkedinUrlError && (
                            <p className="text-xs text-red-500 mt-1">
                              {linkedinUrlError}
                            </p>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Error Message */}
                {isError && (
                  <div className="mt-4 text-center">
                    <p className="text-red-600 text-sm font-medium">
                      {isError}
                    </p>
                  </div>
                )}

                {/* {!isUploading && (
                  <div className="mt-6 flex justify-end">
                    <button
                      onClick={handleClose}
                      className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors duration-200"
                    >
                      Close
                    </button>
                  </div>
                )} */}
                {!isUploading && (
                  <div
                    className={`mt-6 flex ${
                      selectedType === "linkedin"
                        ? "justify-between items-center"
                        : "justify-end"
                    }`}
                  >
                    <button
                      onClick={handleClose}
                      className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors duration-200"
                    >
                      Close
                    </button>

                    {selectedType === "linkedin" && (
                      <button
                        onClick={validateAndSubmitLinkedin}
                        disabled={!linkedinUrl.trim()}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                          linkedinUrl.trim()
                            ? "bg-blue-600 text-white hover:bg-blue-700"
                            : "bg-gray-300 text-gray-500 cursor-not-allowed"
                        }`}
                      >
                        Submit
                      </button>
                    )}
                  </div>
                )}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
    </div>
  );
}

export default ResumeList;
