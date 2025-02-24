import { Fragment, useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, Transition } from "@headlessui/react";
import {
  XMarkIcon,
  DocumentIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  DocumentDuplicateIcon,
  PencilIcon,
} from "@heroicons/react/24/outline";
import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import { saveAs } from "file-saver";
import html2pdf from "html2pdf.js";
import ResumeEditForm from "./ResumeEditForm";
import * as docxPreview from "docx-preview";
import {
  setShowFullScreenModal,
  updateExtractedDetails,
} from "../store/slices/resumeSlice";
import ResumeDetailsModal from "./ResumeDetailsModal";
import CoverLetter from "./ApplicationKitCoverLetter";

function ApplicationKitModal({ isOpen, onClose }) {
  const { isLoading, data, error } = useSelector(
    (state) => state.applicationKit
  );
  const [showPreview, setShowPreview] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [resumeData, setResumeData] = useState(null);
  const previewContainerRef = useRef(null);
  const mainPreviewContainerRef = useRef(null);
  const [analzingOpen, setAnalyzingOpen] = useState(false);
  const dispatch = useDispatch();

  // Sample data
  const sampleData = {
    coverLetter: `
      <h2>Professional Cover Letter</h2>
      <p>Dear Hiring Manager,</p>
      <p>I am writing to express my strong interest in the Software Engineer position at your company. With over 5 years of experience in full-stack development and a proven track record of delivering high-quality solutions, I believe I would be a valuable addition to your team.</p>
      <p>Throughout my career, I have:</p>
      <ul>
        <li>Led development of enterprise applications using React and Node.js</li>
        <li>Implemented scalable cloud solutions on AWS</li>
        <li>Mentored junior developers and promoted best practices</li>
      </ul>
      <p>I am excited about the opportunity to contribute to your team and help drive innovation.</p>
      <p>Best regards,<br>John Doe</p>
    `,
    resumeData: {
      name: "John Doe",
      currentposition: "Senior Software Engineer",
      email: "john.doe@example.com",
      phone: "+1 (555) 123-4567",
      location: "San Francisco, CA",
      summary:
        "Experienced software engineer with expertise in React, Node.js, and cloud technologies.",
      experience: [
        {
          company: "Tech Corp",
          role: "Senior Software Engineer",
          duration: "2020 - Present",
          responsibilities: [
            "Led development of enterprise applications using React and Node.js.",
            "Developed and maintained multiple web applications.",
          ],
        },
        {
          company: "StartUp Inc",
          role: "Full Stack Developer",
          duration: "2018 - 2020",
          responsibilities: [
            "Developed and maintained multiple web applications.",
            "Led development of enterprise applications using React and Node.js.",
          ],
        },
      ],
      education: [
        {
          institution: "University of Technology",
          degree: "Bachelor of Science in Computer Science",
          year: "2018",
        },
      ],
      skills: [
        "React",
        "Node.js",
        "TypeScript",
        "AWS",
        "Docker",
        "GraphQL",
      ]?.map((skill1) => ({ skill: skill1 })),
    },
  };
  console.log(resumeData, "original data");
  console.log(data, "overall data");
  useEffect(() => {
    // if (data?.templates!=undefined) {
    if (data?.templates != undefined) {
      let parsedData =
        typeof data.templates == "string"
          ? JSON.parse(data.templates)
          : data.templates;
      console.log(parsedData?.skills, "parsed skills data ");
      // Clone parsedData before modifying
      let modifiedData = {
        ...parsedData,
        skills:
          typeof data.templates == "string"
            ? parsedData.skills.map((skill1) => ({ skill: skill1 }))
            : data.templates?.skills,
        awardsandAcknowledgements: parsedData.awardsandAcknowledgements.map(
          (x) => ({ achievements: x })
        ),
        address: parsedData?.location?.address,
      };

      // modifiedData.experience = parsedData.experience?.map((x) => ({
      //   duration: x.duration,
      //   company: x.company,
      //   role: x.role,
      //   responsibilities: x.responsibilities?.map((x1) => ({ resp: x1 })),
      // }));
      // Set the updated state
      setResumeData(modifiedData);
    } else {
      setResumeData(sampleData?.resumeData);
    }
  }, [data]);
  // console.log(JSON.parse(resumeData), "resume data");
  useEffect(() => {
    // Update preview whenever resumeData changes
    if (mainPreviewContainerRef.current && resumeData) {
      handleMainPreview();
    }
  }, [resumeData]);

  useEffect(() => {
    // Update popup preview when it's shown
    if (showPreview && previewContainerRef.current && resumeData) {
      handlePreview();
    }
  }, [showPreview, resumeData]);

  const generateDocx = async () => {
    try {
      const response = await fetch("/templates/CVTemplate_Bold.docx");
      if (!response.ok) throw new Error("Failed to load DOCX template.");

      const templateBlob = await response.blob();
      const arrayBuffer = await templateBlob.arrayBuffer();
      const zip = new PizZip(arrayBuffer);
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });
      console.log(resumeData, "resume data");
      await doc.resolveData(resumeData);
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

  const handleDownloadDocx = async () => {
    try {
      const docxBlob = await generateDocx();
      saveAs(docxBlob, "resume.docx");
    } catch (error) {
      console.error("Error downloading DOCX:", error);
    }
  };

  const renderDocxPreview = async (containerRef, docxBlob) => {
    if (!containerRef) {
      console.error("Preview container reference is missing");
      return;
    }

    containerRef.innerHTML = ""; // Clear previous content

    const arrayBuffer = await docxBlob.arrayBuffer();

    try {
      await docxPreview.renderAsync(arrayBuffer, containerRef, null, {
        className: "custom-docx-preview",
        inWrapper: false, // Prevents extra wrapper
        ignoreWidth: true, // Allows responsive scaling
        ignoreHeight: true,
        useBase64URL: true,
        renderHeaders: true,
        renderFooters: true,
        pageShadow: false, // Removes extra padding
      });
    } catch (error) {
      console.error("Error rendering DOCX preview:", error);
    }
  };

  const handleMainPreview = async () => {
    try {
      if (!mainPreviewContainerRef.current) {
        console.error("Main preview container ref is null.");
        return;
      }

      const docxBlob = await generateDocx();
      if (!docxBlob) {
        console.error("Error generating DOCX blob");
        return;
      }

      await renderDocxPreview(mainPreviewContainerRef.current, docxBlob);
    } catch (error) {
      console.error("Error previewing document:", error);
    }
  };

  const handlePreview = async () => {
    try {
      const docxBlob = await generateDocx();
      const arrayBuffer = await docxBlob.arrayBuffer();
      await renderDocxPreview(previewContainerRef.current, arrayBuffer);
    } catch (error) {
      console.error("Error previewing document:", error);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      const element = mainPreviewContainerRef.current;
      if (!element) {
        console.error("Preview container not found!");
        return;
      }

      setTimeout(() => {
        const opt = {
          margin: 10,
          filename: "resume.pdf",
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2, logging: true, useCORS: true },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        };

        html2pdf().set(opt).from(element).save();
      }, 500);
    } catch (error) {
      console.error("Error downloading PDF:", error);
    }
  };

  const handleSaveResume = (updatedData) => {
    setResumeData(updatedData);
    setEditMode(false);
    setShowPreview(false);
  };

  // Loading skeleton component
  const LoadingSkeleton = () => (
    <div className="animate-pulse space-y-4">
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      <div className="h-4 bg-gray-200 rounded w-full"></div>
      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
      <div className="h-4 bg-gray-200 rounded w-full"></div>
      <div className="h-4 bg-gray-200 rounded w-4/5"></div>
    </div>
  );

  const handleEdit = () => {
    dispatch(setShowFullScreenModal(true));
    dispatch(updateExtractedDetails(resumeData));
  };

  console.log(isLoading, "check is loading");
  return (
    <>
      <Transition.Root show={isOpen} as={Fragment}>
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
            <Transition.Child
              as={Fragment}
              enter="transform transition ease-out duration-300"
              enterFrom="translate-y-4 opacity-0"
              enterTo="translate-y-0 opacity-100"
              leave="transform transition ease-in duration-200"
              leaveFrom="translate-y-0 opacity-100"
              leaveTo="translate-y-4 opacity-0"
            >
              <Dialog.Panel className="fixed inset-0 w-full h-full bg-white">
                {/* Header */}
                <div className="sticky top-0 z-10 bg-white border-b border-gray-200">
                  <div className="flex items-center justify-between px-6 py-4">
                    <Dialog.Title
                      as="h2"
                      className="text-2xl font-semibold text-gray-900"
                    >
                      Application Kit
                    </Dialog.Title>
                    <button
                      type="button"
                      onClick={onClose}
                      className="rounded-md p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <span className="sr-only">Close</span>
                      <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="h-[calc(100vh-73px)] overflow-y-auto">
                  <div className="max-w-[1920px] mx-auto px-6 py-8">
                    {/* <div className="grid grid-cols-1 lg:grid-cols-10 gap-8"> */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                      {/* Cover Letter - 40% width */}
                      <div className="relative bg-white rounded-xl border border-gray-200 shadow-lg p-6 overflow-hidde">
                        <h4 className="text-xl font-semibold mb-4 text-gray-900">
                          Job-specific cover letter
                        </h4>
                        {isLoading ? <LoadingSkeleton /> : <CoverLetter />}
                      </div>

                      {/* Job-Specific Resume - 60% width */}
                      <div className="relative bg-white rounded-xl border border-gray-200 shadow-lg p-6 overflow-hidden">
                        <h2 className="text-xl font-semibold mb-4">
                          Job-Specific Resume
                        </h2>
                        {isLoading ? (
                          <LoadingSkeleton />
                        ) : (
                          <div>
                            <div
                              ref={mainPreviewContainerRef}
                              className="docx-preview-container"
                              style={{
                                width: "100%",
                                maxHeight: "450px",
                                overflow: "auto",
                              }}
                            ></div>
                            <div className="space-y-3 mt-5">
                              <button
                                onClick={handleDownloadDocx}
                                className="w-full flex items-center justify-center px-4 py-2 rounded-full border border-gray-300 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 transition"
                              >
                                <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                                Download Docx
                              </button>
                              <button
                                onClick={handleEdit}
                                className="w-full flex items-center justify-center px-4 py-2 rounded-full text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-600 transition duration-200"
                              >
                                <PencilIcon className="h-5 w-5 mr-2" />
                                Edit
                              </button>
                            </div>
                          </div>
                          // <ResumePreview resumeData={resumeData} />
                        )}
                      </div>
                      {/* Follow-up Email Card - Locked */}
                      <div className="relative bg-white rounded-xl border border-gray-200 shadow-lg p-6 overflow-hidde">
                        <h4 className="text-xl font-semibold mb-4 text-gray-900">
                          Job-specific followup email
                        </h4>
                        {isLoading ? (
                          <LoadingSkeleton />
                        ) : (
                          <div className="prose prose-sm overflow-y-auto mb-4 text-gray-700">
                            {/* {console.log(
                              data?.followUp?.[0]?.subject,
                              "check followup"
                            )} */}
                            {/* {data?.followUp?.map((paragraph, index) => ( */}
                            <p
                              // key={index}
                              dangerouslySetInnerHTML={{
                                __html: data?.followUp?.[0]?.subject,
                              }}
                              className="mb-3"
                            />
                            {/* ))} */}
                            {data?.followUp?.[0]?.body?.map(
                              (paragraph, index) => (
                                <p
                                  key={index}
                                  dangerouslySetInnerHTML={{
                                    __html: paragraph,
                                  }}
                                  className="mb-3"
                                />
                              )
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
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
              <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-6 py-5 text-center shadow-xl transition-all sm:w-full sm:max-w-md">
                <div className="flex flex-col items-center">
                  <div className="animate-spin h-10 w-10 border-t-4 border-gray-500 border-solid rounded-full mb-4"></div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    Analyzing Resume
                  </h3>
                  <p className="mt-2 text-gray-500 text-sm">
                    We are analyzing your resume. This will help generate
                    tailored resumes for each job application.
                  </p>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
      {/* Resume Edit Modal */}
      <Transition.Root show={editMode} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => setEditMode(false)}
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

          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-4xl sm:p-6">
                  <div className="absolute right-0 top-0 hidden pr-4 pt-4 sm:block">
                    <button
                      type="button"
                      className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none"
                      onClick={() => setEditMode(false)}
                    >
                      <span className="sr-only">Close</span>
                      <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                      <Dialog.Title
                        as="h3"
                        className="text-xl font-semibold leading-6 text-gray-900 mb-4"
                      >
                        Edit Resume
                      </Dialog.Title>
                      <div className="mt-2">
                        <ResumeEditForm
                          initialData={resumeData || sampleData.resumeData}
                          onSave={handleSaveResume}
                          onCancel={() => setEditMode(false)}
                        />
                      </div>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Popup Preview */}
      <Transition.Root show={showPreview} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => setShowPreview(false)}
        >
          <div className="fixed inset-0 flex items-center justify-center">
            <div className="fixed inset-0 bg-black bg-opacity-50" />
            <div className="relative bg-white w-full h-full max-w-5xl mx-auto overflow-hidden flex flex-col">
              <div className="flex justify-between items-center p-4 border-b">
                <h2 className="text-xl font-semibold text-gray-900">
                  Resume Preview
                </h2>
                <button
                  onClick={() => setShowPreview(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto bg-white p-6">
                <div className="docx-preview-container">
                  <div ref={previewContainerRef} className="docx-preview" />
                </div>
              </div>
              <div className="p-4 border-t bg-white flex justify-end space-x-4">
                <button
                  onClick={handleDownloadDocx}
                  className="flex items-center px-4 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                  Download DOCX
                </button>
                <button
                  onClick={handleDownloadPdf}
                  className="flex items-center px-4 py-2 text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                >
                  <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                  Download PDF
                </button>
              </div>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
      <ResumeDetailsModal onClose={onClose} />
    </>
  );
}

export default ApplicationKitModal;
