import { useState, Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, Transition } from "@headlessui/react";
import {
  PlusIcon,
  EyeIcon,
  XMarkIcon,
  DocumentIcon,
  DocumentTextIcon,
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
} from "../store/slices/applicationKitSlice";
import CoverLetterModal from "../components/CoverLetterModal";
import { getAxios } from "../../api/axiosInstance";
import axios from "axios";
import Button from "../components/ui/Button";
import html2canvas from "html2canvas";
import HtmlPreview from "../components/htmlPreview";

function Applications() {
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedCV, setSelectedCV] = useState(null);
  const [openView, setOpenView] = useState(false);
  const [showCoverLetter, setShowCoverLetter] = useState(false);
  const dispatch = useDispatch();
  const { showModal, jobData, jobIsLoading, jobError } = useSelector(
    (state) => state.applicationKit
  );

  const getJobApplicationData = () => {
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

  useEffect(() => {
    getJobApplicationData();
  }, []);

  // const handleViewApplication = (application) => {
  //   // Prepare the data for ApplicationKitModal
  //   const modalData = {
  //     coverLetter: application?.coverLetter,
  //     templates: sampleData,
  //   };
  //   setOpenView(true);
  //   // Update the Redux store with the application data
  //   dispatch(setData(modalData));
  // };

  const handleViewApplication = (application) => {
    dispatch(setData(null));
    dispatch(setLoading(true));

    const data = {
      application_kit_id: application._id,
    };
    setOpenView(true);
    getAxios("cvdata", "post", data, false)
      .then((res) => {
        // dispatch(setLoading(false));
        // dispatch(setError(null));
        dispatch(
          setData({
            coverLetter: application?.coverLetter,
            templates: res?.[0],
            followUp: application?.followUp,
            application_kit_id: application._id,
          })
        );
      })
      .catch((e) => {
        dispatch(setLoading(false));
        dispatch(setError(e?.message || "Something went wrong"));
        dispatch(setData(null));
      });
    // Update the Redux store with the application data
  };

  const handleOpenCoverLetter = (application) => {
    setSelectedCV(application);
    setShowCoverLetter(true);
  };

  const LoadingSkeleton = () => (
    <div className="animate-pulse bg-white shadow-lg rounded-lg p-6">
      <div className="h-6 bg-gray-300 rounded w-1/3 mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
    </div>
  );

  // const handleCopyFollowUp = (application) => {
  //   if (!application?.followUp || application?.followUp.length === 0) {
  //     alert("No follow-up data available.");
  //     return;
  //   }

  //   // Convert array to string with line breaks
  //   const textToCopy = Array.isArray(application?.followUp)
  //     ? application?.followUp.join("\n")
  //     : followUp;

  //   navigator.clipboard
  //     .writeText(textToCopy)
  //     .then(() => {
  //       alert("Follow-up text copied to clipboard!"); // ✅ Show success toast
  //     })
  //     .catch((err) => {
  //       console.error("Failed to copy text: ", err);
  //       alert("Failed to copy text!"); // ❌ Show error toast
  //     });
  // };

  const handleCopyFollowUp = (application) => {
    if (!application?.followUp || application?.followUp.length === 0) {
      alert("No follow-up data available.");
      return;
    }

    // Format follow-up data properly
    const textToCopy = application.followUp
      .map(
        (item) => `Subject: ${item.subject}\n\n${item.body.join("\n")}` // Merge body text with line breaks
      )
      .join("\n\n---\n\n"); // Add separator between multiple follow-ups if they exist

    // Copy to clipboard
    navigator.clipboard
      .writeText(textToCopy)
      .then(() => {
        alert("Follow-up text copied to clipboard! ✅");
      })
      .catch((err) => {
        console.error("Failed to copy text: ", err);
        alert("Failed to copy text! ❌");
      });
  };

  const handleOpenResume = async (application) => {
    try {
      // 🔹 Step 1: Fetch Resume Data
      const data = { application_kit_id: application._id };
      const response = await getAxios("cvdata", "post", data, false);

      if (!response || response.length === 0) {
        alert("No resume data found!");
        return;
      }

      console.log(response, "check response");
      const resumeData = response[0];
      console.log(resumeData, "check resume data");

      // 🔹 Step 2: Fetch and Process HTML Template
      let processedHtml = await HtmlPreview(resumeData);
      if (!processedHtml) {
        alert("Failed to generate resume preview!");
        return;
      }

      console.log(processedHtml, "Processed HTML");

      // 🔹 Step 3: Convert Processed HTML to Image
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = processedHtml;

      // ✅ Apply styles to ensure full capture
      tempDiv.style.position = "absolute";
      tempDiv.style.left = "-9999px"; // Hide from viewport
      tempDiv.style.width = "fit-content"; // Ensure full width capture
      // tempDiv.style.padding = "20px"; // Add padding to prevent cutting off

      document.body.appendChild(tempDiv);

      const canvas = await html2canvas(tempDiv, {
        scale: 3, // ✅ Higher scale for better resolution
        useCORS: true, // ✅ Handle cross-origin images
        scrollX: 0,
        scrollY: 0,
        windowWidth: tempDiv.scrollWidth, // ✅ Ensure full width is captured
        windowHeight: tempDiv.scrollHeight, // ✅ Ensure full height is captured
      });

      document.body.removeChild(tempDiv);
      const imageUrl = canvas.toDataURL("image/png");

      // 🔹 Step 4: Open Image in New Tab
      const newTab = window.open("", "_blank");
      if (!newTab) {
        alert("Popup blocked! Please allow pop-ups.");
        return;
      }

      setTimeout(() => {
        // Use a wider fixed width and center the image
        newTab.document.write(`
          <html>
            <head>
              <title>Resume Preview</title>
              <style>
                body {
                  margin: 0;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  background: #f5f5f5;
                }
                .resume-container {
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  width: 50vw;
                  height: auto;
                  padding: 20px;
                  background: white;
                  border-radius: 10px;
                  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.2);
                }
                img {
                  width: 100%;
                }
              </style>
            </head>
            <body>
              <div class="resume-container">
                <img src="${imageUrl}" alt="Resume Preview">
              </div>
            </body>
          </html>
        `);
      }, 500);
    } catch (error) {
      console.error("Error loading resume:", error);
      alert("Failed to load resume.");
    }
  };

  // const handleOpenResume = async (application) => {
  //   try {
  //     // Step 1: Fetch Resume Data
  //     const data = { application_kit_id: application._id };
  //     getAxios("cvdata", "post", data, false).then(async (res) => {
  //       // Step 2: Generate Resume HTML Template
  //       const resumeData = res[0]?.templates;
  //       console.log(resumeData, "check resume data");
  //       const resumeHtml = `
  //     <div id="resume-template" style="
  //       width: 800px;
  //       padding: 20px;
  //       font-family: Arial, sans-serif;
  //       line-height: 1.5;
  //       background: white;

  //     ">
  //       <h3>test<>
  //     </div>
  //   `;

  //       // Step 3: Convert HTML to Image
  //       const tempDiv = document.createElement("div");
  //       tempDiv.innerHTML = resumeHtml;
  //       document.body.appendChild(tempDiv);

  //       const canvas = await html2canvas(tempDiv, {
  //         scale: 2, // Higher scale for better resolution
  //         useCORS: true,
  //       });

  //       document.body.removeChild(tempDiv);
  //       const imageUrl = canvas.toDataURL("image/png");

  //       // Step 4: Open Image in New Tab
  //       const newTab = window.open("", "_blank");
  //       if (!newTab) {
  //         alert("Popup blocked! Please allow pop-ups.");
  //         return;
  //       }

  //       newTab.document.write(`
  //     <html>
  //       <head>
  //         <title>Resume Preview</title>
  //         <style>
  //           body { display: flex; justify-content: center; align-items: center; height: 100vh; background: #f5f5f5; margin: 0; }
  //           .resume-container { text-align: center; padding: 20px; background: white; border-radius: 10px; box-shadow: 0px 4px 10px rgba(0,0,0,0.2); }
  //           img { max-width: 90%; max-height: 90vh; border: 5px solid #ddd; border-radius: 10px; }
  //         </style>
  //       </head>
  //       <body>
  //         <div class="resume-container">
  //           <img src="${imageUrl}" alt="Resume Preview">
  //         </div>
  //       </body>
  //     </html>
  //   `);
  //     });
  //   } catch (error) {
  //     console.error("Error loading resume:", error);
  //     alert("Failed to load resume.");
  //   }
  // };

  return (
    <div className="py-10 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
          <div className="text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Job Hub
            </h1>
            <p className="text-gray-500 text-sm">
              Track and manage all your job applications effortlessly.
            </p>
          </div>
          {jobData?.length !== 0 && (
            <Button
              onClick={() => dispatch(setShowModal(true))}
              leftIcon={<PlusIcon className="h-5 w-5" />}
              variant="primary"
            >
              New Application Kit
            </Button>
            // <button
            //   onClick={() => dispatch(setShowModal(true))}
            //   className="flex items-center bg-indigo-600 text-white px-4 sm:px-5 py-2 sm:py-3 rounded-lg font-medium text-sm hover:bg-indigo-700 shadow-md w-full sm:w-auto"
            // >

            //   New Application Kit
            // </button>
          )}
        </div>

        {/* Applications Table */}
        {jobIsLoading ? (
          <LoadingSkeleton /> // ✅ Show Skeleton when loading
        ) : jobError ? (
          <div className="text-red-600 text-center py-4">{jobError}</div> // ✅ Show Error if API fails
        ) : jobData?.length === 0 ? (
          // ✅ No Application Kits Found Screen
          <div className="flex flex-col items-center justify-center min-h-[40vh] bg-gray-100">
            {/* Document Icon */}
            <DocumentTextIcon className="w-16 h-16 text-gray-500" />

            {/* Main Heading */}
            <h2 className="text-gray-600 text-2xl font-semibold mt-4">
              No application kits found
            </h2>

            {/* Subtext with italic styling */}
            <p className="text-gray-500 text-lg italic mt-2">
              Let's create one!
            </p>

            {/* Create Button */}
            <button
              onClick={() => dispatch(setShowModal(true))}
              className="mt-6 px-6 py-3 flex items-center bg-indigo-600 text-white rounded-full text-lg font-medium shadow-lg hover:bg-indigo-700 transition-all"
            >
              Create Application Kit
              <span className="ml-2">→</span>
            </button>
          </div>
        ) : (
          <div className="bg-white shadow-lg rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-indigo-50 text-gray-700 text-sm">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left font-semibold">Job</th>

                    <th className="px-6 py-4 text-left font-semibold">
                      Resume
                    </th>
                    <th className="px-6 py-4 text-left font-semibold">
                      Cover Letter
                    </th>
                    {/* <th className="px-6 py-4 text-left font-semibold">
                      Follow-up
                    </th> */}
                    <th className="px-6 py-4 text-left font-semibold">
                      Application Kit
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {jobData?.map((application, index) => (
                    <tr
                      key={application?.id}
                      className="hover:bg-gray-50 transition-all"
                    >
                      <td className="px-6 py-4 text-indigo-600 font-medium">
                        {"Interested"}
                      </td>
                      <td className="px-6 py-4 text-gray-900 font-semibold">
                        {application.appliedjobtitle}
                      </td>

                      <td className="px-6 py-4 text-gray-700">
                        <button
                          onClick={() => handleOpenResume(application)}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200"
                        >
                          Open
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleOpenCoverLetter(application)}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200"
                        >
                          Open
                        </button>
                      </td>
                      {/* <td className="px-6 py-4 text-gray-700">
                       <button
                          onClick={() => handleCopyFollowUp(application)} // ✅ Pass followUp data
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200"
                        >
                          Copy
                        </button>
                      </td> */}
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleViewApplication(application)}
                          className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-md"
                        >
                          <EyeIcon className="h-4 w-4 mr-2" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Cover Letter Modal */}
      <CoverLetterModal
        isOpen={showCoverLetter}
        onClose={() => setShowCoverLetter(false)}
        selectedCV={selectedCV}
      />

      {/* Resume Upload Modal */}
      <ResumeUploadModal
        isOpen={showModal}
        onClose={() => dispatch(setShowModal(false))}
      />

      {/* Application Kit Modal */}
      <ApplicationKitModal
        isOpen={openView}
        onClose={() => setOpenView(false)}
      />
    </div>
  );
}

export default Applications;
