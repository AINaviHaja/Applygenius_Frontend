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
} from "../store/slices/applicationKitSlice";
import ApplicationKitModal from "./ApplicationKitModal";

const api = axios.create({
  baseURL: "https://n8n.ytlabs.click/webhook",
});

function ResumeUploadModal({ isOpen, onClose }) {
  const [jobDescription, setJobDescription] = useState("");
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showApplicationKit, setShowApplicationKit] = useState(false);
  const dispatch = useDispatch();
  const { isLoading, data } = useSelector((state) => state.applicationKit);

  // Handle file selection
  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) setFile(selectedFile);
  };

  // Drag & Drop handlers
  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const droppedFile = event.dataTransfer.files[0];
    if (droppedFile) setFile(droppedFile);
  };

  // Form Submission
  const handleGenerate = async () => {
    if (!jobDescription.trim() || !file) return;

    setShowApplicationKit(true);
    dispatch(setLoading(true));

    try {
      // Create a serializable version of the file data
      const fileData = {
        name: file.name,
        type: file.type,
        size: file.size,
      };

      // Create form data for API request
      const formData = new FormData();
      formData.append("jobDescription", jobDescription);
      formData.append("cv", file);

      const response = await api.post("resume-upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      console.log(response?.data?.[0]?.message?.coverletter, "check response");
      console.log(response?.data?.[0]?.message?.tailoredcv, "cover letter");
      // console.log(
      //   JSON.parse(response.data.message?.tailoredcv),
      //   "tailored data"
      // );
      // Store only serializable data
      dispatch(
        setData({
          coverLetter: response?.data?.[0]?.message?.coverletter,
          templates: response?.data?.[0]?.message?.tailoredcv,
          // followupEmail: response.data.followupEmail,
          fileInfo: fileData, // Store file metadata instead of the File object
        })
      );
    } catch (err) {
      console.error("Generation error:", err);
      dispatch(setError(err.message));
      // dispatch(setData(null));
    }
  };

  const handleApplicationKitClose = () => {
    setShowApplicationKit(false);
    dispatch(setShowModal(false));
  };
  console.log(data, "check data on Resume upload modal");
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
                      onClick={onClose}
                    >
                      <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="text-center">
                    <Dialog.Title
                      as="h3"
                      className="text-xl font-semibold leading-6 text-gray-900"
                    >
                      Create a new application kit
                    </Dialog.Title>
                  </div>

                  {/* Upload Resume */}
                  <div className="mt-6 p-6 bg-gray-100 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Upload Resume
                    </label>
                    <div
                      className={`border-2 border-dashed rounded-lg p-6 cursor-pointer text-center transition 
                        ${
                          isDragging
                            ? "border-indigo-500 bg-indigo-50"
                            : "border-gray-300 hover:border-indigo-500"
                        } 
                        ${file ? "bg-green-50 border-green-500" : ""}`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept=".pdf,.docx"
                        className="hidden"
                      />
                      <DocumentArrowUpIcon
                        className={`mx-auto h-12 w-12 ${
                          file ? "text-green-500" : "text-gray-400"
                        }`}
                      />
                      {file ? (
                        <p className="mt-2 text-sm text-green-600">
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
                  </div>

                  {/* Job Description */}
                  <div className="mt-6 p-6 bg-gray-100 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Job Description
                    </label>
                    <textarea
                      rows={8}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-3"
                      placeholder="Paste the job description here"
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                    />
                  </div>

                  {/* Buttons */}
                  <div className="mt-6 flex justify-between">
                    <button
                      className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-300"
                      onClick={onClose}
                    >
                      Close
                    </button>
                    <button
                      className="flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:bg-indigo-400"
                      onClick={handleGenerate}
                      disabled={!jobDescription.trim() || !file}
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
