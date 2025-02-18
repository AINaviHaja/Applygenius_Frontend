import { useState, Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, Transition } from "@headlessui/react";
import { PlusIcon, EyeIcon, XMarkIcon } from "@heroicons/react/24/outline";
import ResumeUploadModal from "../components/ResumeUploadModal";
import ApplicationKitModal from "../components/ApplicationKitModal";
import { setShowModal, setData } from "../store/slices/applicationKitSlice";
import CoverLetterModal from "../components/CoverLetterModal";

function Applications() {
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedCV, setSelectedCV] = useState(null);
  const [openView, setOpenView] = useState(false);
  const [showCoverLetter, setShowCoverLetter] = useState(false);
  const dispatch = useDispatch();
  const { showModal } = useSelector((state) => state.applicationKit);
  const sampleCoverLetter = `<div style="max-width: 600px; margin: auto; font-family: Arial, sans-serif; line-height: 1.6;"><p>Dear Hiring Manager,</p><br/><p>I am excited to apply for the <strong>Data Analyst</strong> position. With extensive experience in <strong>SQL</strong> and <strong>reporting tools</strong>, I am eager to contribute my expertise to your team.</p><br/><p>In my previous role at <strong>Yozy Technologies LLP</strong>, I successfully <strong>designed User Interactive Web pages and visually appealing User Interfaces</strong> by leveraging <strong>HTML and CSS</strong>. My background in <strong>advanced SQL queries and data visualization</strong> makes me a strong fit for this position.</p><br/><p>I am particularly excited about this opportunity because <strong>of my proficiency in data visualization and dashboard creation aligning with the role expectations</strong>. I am confident that my skills and experience will bring measurable value to your team.</p><br/><p>I welcome the opportunity to discuss how my background aligns with this role. Please feel free to contact me at your convenience.</p><br/><p>Best regards,</p><p><strong>Divviya C</strong></p></div>`;
  const applications = [
    {
      id: 1,
      jobTitle: "Data Analyst",
      status: "Interested",
      coverLetter: sampleCoverLetter,
      resume: {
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
      followUp: "Follow-up email with insights on data trends...",
    },
    {
      id: 2,
      jobTitle: "ReactJS Developer",
      status: "Interested",
      coverLetter: sampleCoverLetter,
      resume: {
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
      followUp: "Follow-up email highlighting frontend skills...",
    },
  ];

  const handleViewApplication = (application) => {
    // Prepare the data for ApplicationKitModal
    const modalData = {
      coverLetter: application?.coverLetter,
      templates: application?.resume,
    };
    setOpenView(true);
    // Update the Redux store with the application data
    dispatch(setData(modalData));
  };

  const handleOpenCoverLetter = (application) => {
    setSelectedCV(application);
    setShowCoverLetter(true);
  };

  return (
    <div className="py-10 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Job Hub</h1>
            <p className="text-gray-500 text-sm">
              Track and manage all your job applications effortlessly.
            </p>
          </div>
          <button
            onClick={() => dispatch(setShowModal(true))}
            className="flex items-center bg-indigo-600 text-white px-5 py-3 rounded-lg font-medium text-sm hover:bg-indigo-700 shadow-md"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            New Application Kit
          </button>
        </div>

        {/* Applications Table */}
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-indigo-50 text-gray-700 text-sm">
              <tr>
                <th className="px-6 py-4 text-left font-semibold">Status</th>
                <th className="px-6 py-4 text-left font-semibold">Job</th>
                <th className="px-6 py-4 text-left font-semibold">
                  Cover Letter
                </th>
                <th className="px-6 py-4 text-left font-semibold">Resume</th>
                <th className="px-6 py-4 text-left font-semibold">Follow-up</th>
                <th className="px-6 py-4 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {applications.map((application) => (
                <tr
                  key={application.id}
                  className="hover:bg-gray-50 transition-all"
                >
                  <td className="px-6 py-4 text-indigo-600 font-medium">
                    {application.status}
                  </td>
                  <td className="px-6 py-4 text-gray-900 font-semibold">
                    {application.jobTitle}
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
                    {application.resume.summary}
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    {application.followUp}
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
