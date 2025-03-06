import { Fragment, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon, DocumentArrowUpIcon } from "@heroicons/react/24/outline";
import {
  setShowUploadModal,
  parseResume,
  setShowFullScreenModal,
} from "../store/slices/resumeSlice";
import { message } from "antd";

function NewResumeModal() {
  const dispatch = useDispatch();
  const { showUploadModal, isLoading, error } = useSelector(
    (state) => state.resume
  );
  const [isDragging, setIsDragging] = useState(false);
  const [jobTitle, setJobTitle] = useState("");
  const [file, setFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const handleClose = () => {
    dispatch(setShowUploadModal(false));
    setFile(null);
    setJobTitle("");
  };

  const validateFile = (file) => {
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!validTypes.includes(file.type)) {
      return "Please upload a PDF or DOCX file";
    }
    if (file.size > 5 * 1024 * 1024) {
      return "File size should be less than 5MB";
    }
    return null;
  };

  const handleFileSelection = (selectedFile) => {
    const error = validateFile(selectedFile);
    if (error) {
      message.error(error);
      return;
    }
    setFile(selectedFile);
  };

  const handleFileInput = (e) => {
    if (e.target.files.length > 0) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length > 0) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = () => {
    if (!file) {
      message.warning("Please upload a resume.");
      return;
    }
    if (!jobTitle.trim()) {
      message.warning("Please enter a job title.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("jobTitle", jobTitle);

    setIsSubmitting(true);
    dispatch(setShowFullScreenModal(true));
    setIsSubmitting(false);
  };

  return (
    <Transition appear show={showUploadModal} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <Dialog.Title
                  as="h3"
                  className="text-lg font-semibold leading-6 text-gray-900"
                >
                  Upload Resume
                </Dialog.Title>

                <div className="mt-4">
                  <div
                    className={`border-2 border-dashed rounded-lg p-6 cursor-pointer text-center transition-colors
                      ${
                        isDragging
                          ? "border-indigo-500 bg-indigo-50"
                          : "border-gray-300 hover:border-indigo-500"
                      }`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileInput}
                      accept=".pdf,.docx"
                      className="hidden"
                    />
                    <DocumentArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
                    {file ? (
                      <p className="mt-2 text-sm text-green-600">{file.name}</p>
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

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700">
                      Job Title
                    </label>
                    <input
                      type="text"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="Enter job title"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                  </div>

                  {error && (
                    <p className="mt-2 text-sm text-red-600">{error}</p>
                  )}
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    className="inline-flex justify-center rounded-md border border-transparent bg-indigo-100 px-4 py-2 text-sm font-medium text-indigo-900 hover:bg-indigo-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                    onClick={handleClose}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                    onClick={handleSubmit}
                  >
                    Submit
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}

export default NewResumeModal;
