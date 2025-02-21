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

function Applications() {
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedCV, setSelectedCV] = useState(null);
  const [openView, setOpenView] = useState(false);
  const [showCoverLetter, setShowCoverLetter] = useState(false);
  const dispatch = useDispatch();
  const { showModal, jobData, jobIsLoading, jobError } = useSelector(
    (state) => state.applicationKit
  );
  const sampleData = {
    _id: "67b5d576953cb8e543cde92b",
    userId: "67b5b65042ec76f960c9dc2d",
    Application_id: "67b5d55a953cb8e543cde92a",
    firstName: "Divviya",
    lastName: "C",
    appliedJobTitle: "Reactjs Developer",
    email: "divviya1999@gmail.com",
    location: {
      address: "Plot No-1, Ambaal Colony, R.M.S Colony Extension, Karumandpama",
      city: "Trichy",
      country: "",
      postcode: "1",
    },
    phoneNumber: "7339446790",
    linkedinProfile: "",
    blog: "",
    portfolio: "",
    twitterProfile: "",
    currentPosition: "Software Engineer",
    summary:
      "Forward-thinking Software Engineer with strong proficiency in React and React Native, experienced in developing and maintaining web and mobile applications. Proficient in HTML, CSS, and agile methodologies, with excellent problem-solving skills and a collaborative team player.",
    skills: [
      "React",
      "React Native",
      "HTML",
      "CSS",
      "Javascript",
      "Node.js",
      "Git",
      "JIRA",
      "Agile",
    ],
    experience: [
      {
        from: "04/2021",
        to: "Present",
        companyName: "Yozy Technologies LLP",
        position: "Software Engineer",
        responsibilities:
          "Design, develop, and maintain web applications using React and Redux. Collaborate with team members to ensure project requirements are met, writing clean and efficient code, and participating in code reviews.",
      },
      {
        from: "08/2012",
        to: "04/2021",
        companyName: "Pagelightprime Solutions Prvt Lmtd",
        position: "Software Engineer",
        responsibilities:
          "Designed and developed user interfaces with a focus on responsive design, using HTML, CSS, and JavaScript. Participated in agile development practices and collaborated with cross-functional teams.",
      },
    ],
    education: [
      {
        degree: "Bachelor Of Information Technology",
        institution: "Saranathan College Of Engineering (Anna University)",
        from: "2016",
        to: "2020",
        city: "Trichy",
        region: "",
        description: "",
      },
    ],
    certifications: [],
    projects: [
      {
        title: "Nippon Paint Mobile Application",
        description:
          "Developed a mobile application using React Native, focusing on high-quality user interfaces and efficient coding practices.",
        technologies: ["React Native", "React", "JavaScript"],
      },
      {
        title: "YozyMe Web Application",
        description:
          "Worked on YozyMe using React.js to create interactive and responsive web pages.",
        technologies: ["React", "JavaScript", "HTML", "CSS"],
      },
    ],
    communication:
      "Strong communication skills with experience collaborating in team environments.",
    leadership: "",
    references: "",
    awardsandAcknowledgements: [
      "Led a team of 10 engineers to develop a cloud-based automation system, reducing deployment time by 60%.",
      "Successfully implemented an AI-driven lead generation system, increasing conversion rates by 35% in six months.",
    ],
  };

  console.log(jobData, "job data");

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
          {console.log(jobData?.length, "check length")}
          {jobData?.length !== 0 && (
            <button
              onClick={() => dispatch(setShowModal(true))}
              className="flex items-center bg-indigo-600 text-white px-4 sm:px-5 py-2 sm:py-3 rounded-lg font-medium text-sm hover:bg-indigo-700 shadow-md w-full sm:w-auto"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              New Application Kit
            </button>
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
                      Cover Letter
                    </th>
                    <th className="px-6 py-4 text-left font-semibold">
                      Resume
                    </th>
                    <th className="px-6 py-4 text-left font-semibold">
                      Follow-up
                    </th>
                    <th className="px-6 py-4 text-left font-semibold">
                      Application Kit
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {jobData?.map((application) => (
                    <tr
                      key={application?.id}
                      className="hover:bg-gray-50 transition-all"
                    >
                      <td className="px-6 py-4 text-indigo-600 font-medium">
                        {"Interested"}
                      </td>
                      {console.log(application, "mapped data")}
                      <td className="px-6 py-4 text-gray-900 font-semibold">
                        {application.appliedjobtitle}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleOpenCoverLetter(application)}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200"
                        >
                          Open
                        </button>
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        <button
                          // onClick={() => handleOpenCoverLetter(application)}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200"
                        >
                          Open
                        </button>
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {/* <button
                          // onClick={() => handleOpenCoverLetter(application)}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200"
                        >
                          Copy
                        </button> */}
                        <button
                          onClick={() => handleCopyFollowUp(application)} // ✅ Pass followUp data
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200"
                        >
                          Copy
                        </button>
                      </td>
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
