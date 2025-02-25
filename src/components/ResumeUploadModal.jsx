import { Fragment, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon, DocumentArrowUpIcon } from "@heroicons/react/24/outline";
import axios from "axios";
import {
  setLoading,
  setData,
  setError,
  setShowModal,
  setJobData,
  setJobLoading,
  setJobError,
} from "../store/slices/applicationKitSlice";
import ApplicationKitModal from "./ApplicationKitModal";
import { getAxios } from "../../api/axiosInstance";
import * as Mammoth from "mammoth";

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
  const dispatch = useDispatch();
  const { isLoading, data } = useSelector((state) => state.applicationKit);

  // if(file.type ==="application/vnd.openxmlformats-officedocument.wordprocessingml.document"){

  // }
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
              console.log("Extracted Text:", result.value);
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
              console.log("Extracted Text:", result.value);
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

  console.log(selectedJdFile, "selected jd file");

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
    let data = JSON.stringify({
      userid: "67b5ae0d42ec76f960c9dc27",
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
  };
  console.log(extractedCVText, "extracted text");
  // Form Submission
  const handleGenerate = async () => {
    setShowApplicationKit(true);
    dispatch(setLoading(true));

    try {
      // Create form data for API request
      const formData = new FormData();
      const checkResumeType =
        resumeType == "upload" && cvFileType == "pdf" ? "file" : "text";
      const checkJDType =
        jobDescriptionType == "upload" && jdFileType == "pdf" ? "file" : "text";
      const type =
        checkResumeType == "text" && checkJDType == "text"
          ? 1
          : checkResumeType == "file" && checkJDType == "text"
          ? 2
          : checkResumeType == "file" && checkJDType == "file"
          ? 3
          : 4;
      console.log(type, "type check");
      formData.append(
        "jobDescription",
        checkJDType == "file" ? selectedJdFile : jobDescription
      );
      formData.append(
        "cv",
        checkResumeType == "file"
          ? file
          : resumeType == "linkedin"
          ? linkedinURL
          : extractedCVText
      );
      formData.append("type", type);
      formData.append("userid", "67b5ae0d42ec76f960c9dc27");
      getAxios("cv-store", "post", formData, true)
        .then((res) => {
          // console.log(res?.[0], "response from an api");
          // setLoading(false);
          console.log(
            {
              coverLetter: res?.[0]?.coverLetter,
              templates: res?.[0],
              application_kit_id: res?.[0]?.Application_id,
            },
            "check response"
          );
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
          dispatch(setError(e.message));
        });
      // Create a serializable version of the file data

      // const response = await api.post("cv-store", formData, {
      //   headers: { "Content-Type": "multipart/form-data" },
      // });
      // console.log(response?.data?.[0]?.message?.coverletter, "check response");
      // console.log(response?.data?.[0]?.message?.tailoredcv, "cover letter");
      // // console.log(
      // //   JSON.parse(response.data.message?.tailoredcv),
      // //   "tailored data"
      // // );
      // // Store only serializable data
      // dispatch(
      //   setData({
      //     coverLetter: response?.data?.[0]?.message?.coverletter,
      //     templates: response?.data?.[0]?.message?.tailoredcv,
      //     // followupEmail: response.data.followupEmail,
      //     fileInfo: fileData, // Store file metadata instead of the File object
      //   })
      // );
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
  };

  const handleResumeType = (type) => {
    if (type != resumeType) {
      setResumeType(type);
      setFile(null);
      setLinkedinURL("");
      setExtractedCVText("");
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

  const checkJdData =
    jobDescriptionType == "upload" && jdFileType == "pdf"
      ? !selectedJdFile
      : !jobDescription?.trim();
  const checkCvData =
    resumeType == "upload" && cvFileType == "pdf"
      ? !file
      : resumeType == "linkedin"
      ? !linkedinURL?.trim()
      : !extractedCVText?.trim();

  console.log(
    jobDescriptionType == "upload" && jdFileType == "pdf",
    !selectedJdFile,
    !jobDescription?.trim(),
    resumeType == "upload" && cvFileType == "pdf",
    !file,
    resumeType == "linkedin",
    !linkedinURL?.trim(),
    !extractedCVText?.trim(),
    "check conditions"
  );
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

  return (
    <>
      <Transition.Root show={isOpen && !showApplicationKit} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={onClose}>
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

          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-6 pb-6 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-2xl mx-auto">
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
                      Generate a{" "}
                      <span className="text-indigo-600">
                        New Application Kit
                      </span>
                    </Dialog.Title>
                  </div>
                  {console.log(file, "resume input file")}
                  {/* Resume Input */}
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Resume Input
                    </label>
                    <div className="flex space-x-2">
                      <button
                        className={`px-4 py-2 text-sm rounded-md border-2 ${
                          resumeType === "upload"
                            ? " text-indigo-500 border-indigo-500"
                            : "bg-gray-200"
                        }`}
                        onClick={() => handleResumeType("upload")}
                      >
                        Upload Resume
                      </button>
                      <button
                        className={`px-4 py-2 text-sm rounded-md border-2 ${
                          resumeType === "linkedin"
                            ? "text-indigo-500 border-indigo-500"
                            : "bg-gray-200"
                        }`}
                        onClick={() => handleResumeType("linkedin")}
                      >
                        LinkedIn URL
                      </button>
                    </div>

                    {resumeType === "upload" && (
                      <div
                        data-drop-target="cv"
                        className={`mt-3 border-2 border-dashed rounded-lg p-6 cursor-pointer text-center transition 
                        ${
                          isDraggingCV
                            ? "border-indigo-500 bg-indigo-50"
                            : "border-gray-300 hover:border-indigo-500"
                        }
                        ${file ? "bg-indigo-50 border-indigo-500" : ""}`}
                        onDragOver={(e) => handleDragOver(e, "cv")}
                        onDragLeave={() => handleDragLeave("cv")}
                        onDrop={(event) => handleDrop(event, "cv")}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={(e) => handleFileChange(e, "cv")}
                          accept=".pdf,.docx"
                          className="hidden"
                        />
                        <DocumentArrowUpIcon
                          className={`mx-auto h-12 w-12 ${
                            file ? "text-indigo-500" : "text-gray-400"
                          }`}
                        />
                        {file ? (
                          <p className="mt-2 text-sm text-indigo-600">
                            {file.name}
                          </p>
                        ) : (
                          <p className="mt-2 text-sm text-gray-500">
                            Drag & drop your resume here or click to upload
                            <br />
                            <span className="text-xs">
                              (PDF or DOCX files only)
                            </span>
                          </p>
                        )}
                      </div>
                    )}

                    {resumeType === "linkedin" && (
                      <>
                        <input
                          type="text"
                          // className=`mt-3 w-full px-3 py-2 border rounded-md ${urlError ? "border-red-500" : "border-gray-300"}`
                          // className={`mt-3 w-full px-3 py-2 border rounded-md ${
                          //   linkedinURL?.trim() && !isValidURL(linkedinURL)
                          //     ? "border-gray-300"
                          //     : "border-red-500"
                          // }`}
                          className="mt-3 w-full px-3 py-2 border rounded-md"
                          placeholder="Enter your LinkedIn profile URL"
                          value={linkedinURL}
                          onChange={(e) => setLinkedinURL(e.target.value)}
                        />
                        {}
                      </>
                    )}
                  </div>

                  {/* Job Description */}
                  {/* Job Description Input */}
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Job Description
                    </label>
                    <div className="flex space-x-2">
                      <button
                        className={`px-4 py-2 text-sm rounded-md border-2 ${
                          jobDescriptionType === "text"
                            ? "text-indigo-500 border-indigo-500"
                            : "bg-gray-200"
                        }`}
                        onClick={() => handleJobDescriptionType("text")}
                      >
                        Enter Text
                      </button>
                      <button
                        className={`px-4 py-2 text-sm rounded-md border-2 ${
                          jobDescriptionType === "linkedin"
                            ? "text-indigo-500 border-indigo-500"
                            : "bg-gray-200"
                        }`}
                        onClick={() => handleJobDescriptionType("linkedin")}
                      >
                        Job URL
                      </button>
                      <button
                        className={`px-4 py-2 text-sm rounded-md border-2 ${
                          jobDescriptionType === "upload"
                            ? "text-indigo-500 border-indigo-500"
                            : "bg-gray-200"
                        }`}
                        onClick={() => handleJobDescriptionType("upload")}
                      >
                        Upload File
                      </button>
                    </div>

                    {jobDescriptionType === "text" && (
                      <textarea
                        rows={8}
                        className="block mt-3 w-full rounded-md border focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-3"
                        placeholder="Paste the job description here"
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                      />
                    )}
                    {jobDescriptionType === "upload" && (
                      <div
                        data-drop-target="jd"
                        className={`mt-3 border-2 border-dashed rounded-lg p-6 cursor-pointer text-center transition 
                        ${
                          isDraggingJD
                            ? "border-indigo-500 bg-indigo-50"
                            : "border-gray-300 hover:border-indigo-500"
                        }
                        ${
                          selectedJdFile ? "bg-indigo-50 border-indigo-500" : ""
                        }`}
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
                            selectedJdFile ? "text-indigo-500" : "text-gray-400"
                          }`}
                        />
                        {selectedJdFile ? (
                          <p className="mt-2 text-sm text-indigo-600">
                            {selectedJdFile.name}
                          </p>
                        ) : (
                          <p className="mt-2 text-sm text-gray-500">
                            Drag & drop your job description here or click to
                            upload
                            <br />
                            <span className="text-xs">
                              (PDF or DOCX files only)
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

                  {/* Buttons */}
                  <div className="mt-6 flex justify-between">
                    <button
                      className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-300"
                      onClick={handleApplicationKitClose}
                    >
                      Close
                    </button>
                    {console.log(
                      checkJdData,
                      checkCvData,
                      !checkJdData,
                      !checkCvData,
                      !checkJdData && !checkCvData,
                      "check generate"
                    )}
                    <button
                      className="flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:bg-indigo-400"
                      onClick={handleGenerate}
                      disabled={checkJdData || checkCvData}
                    >
                      Generate
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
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
