import { useState, Fragment, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  PlusIcon,
  ShareIcon,
  PencilIcon,
  EllipsisVerticalIcon,
  TrashIcon,
  DocumentDuplicateIcon,
} from "@heroicons/react/24/outline";
import { Dialog, Transition } from "@headlessui/react";
import {
  setShowUploadModal,
  setShowFullScreenModal,
  updateExtractedDetails,
} from "../store/slices/resumeSlice";
import NewResumeModal from "../components/NewResumeModal";
import ResumeDetailsModal from "../components/ResumeDetailsModal";

function Resume() {
  const dispatch = useDispatch();
  const [menuOpen, setMenuOpen] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [selectedResume, setSelectedResume] = useState(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareLink, setShareLink] = useState("");
  const [resumes, setResumes] = useState([
    {
      date: "2/5/2025",
      id: 1,
      firstName: "Divviya C",
      email: "divviya@gmail.com",
      lastName: "C",
      phone: "7339446790",
      location: "Trichy",
      linkedin: "https://linkedin.com/in/divviya",
      professionalSummary:
        "Forward-thinking Software Engineer with a strong background in React.js and React Native. Adept at developing scalable web and mobile applications. Proven ability to work in dynamic environments and collaborate effectively in teams.",
      employmentHistory: [
        {
          jobTitle: "Software Engineer",
          employer: "Yozy Technologies LLP",
          startDate: "01-04-2021",
          endDate: "Present",
          description:
            "• Worked on various projects including Nippon Paint (Mobile App, React Native) and YozyMe (Web App, React.js).\n• Designed complex UI components using Material UI, Bootstrap, and React Native Elements.",
        },
        {
          jobTitle: "Software Engineer",
          employer: "Pagelightprime Solutions Pvt Ltd",
          startDate: "01-08-2012",
          endDate: "01-04-2021",
          description:
            "• Led the development of a mobile-friendly UI for PLP.\n• Created interactive web applications using HTML, CSS, JavaScript, and React.\n• Implemented ES6+ features to improve application performance.",
        },
      ],
      educationHistory: [
        {
          courseName: "Bachelor Of IT",
          school: "Saranathan College Of Engineering",
          startDate: "01-01-2016",
          endDate: "01-01-2020",
          description:
            "Graduated with distinction in Information Technology. Focused on software development, data structures, and algorithms.",
        },
      ],
      skills: [
        {
          name: "React Native",
          proficiency: 5,
        },
        {
          name: "React",
          proficiency: 4,
        },
        {
          name: "MongoDB",
          proficiency: 3,
        },
        {
          name: "HTML and CSS",
          proficiency: 5,
        },
        {
          name: "Express and Node",
          proficiency: 4,
        },
      ],
      wantedjobtitle: "Software Engineer",
      customSections: [
        {
          title: "Certifications",
          items: [
            "AWS Certified Developer – Associate",
            "React Native Advanced Certification",
          ],
        },
        {
          title: "Languages",
          items: ["English - Fluent", "Tamil - Native"],
        },
      ],
    },
    {
      date: "2/5/2025",
      id: 2,
      firstName: "Divviya Chandrasekaran",
      email: "divviya@gmail.com",
      lastName: "C",
      phone: "7339446790",
      location: "Trichy",
      linkedin: "https://linkedin.com/in/divviya",
      professionalSummary:
        "Forward-thinking Software Engineer with a strong background in React.js and React Native. Adept at developing scalable web and mobile applications. Proven ability to work in dynamic environments and collaborate effectively in teams.",
      employmentHistory: [
        {
          jobTitle: "Software Engineer",
          employer: "Yozy Technologies LLP",
          startDate: "01-04-2021",
          endDate: "Present",
          description:
            "• Worked on various projects including Nippon Paint (Mobile App, React Native) and YozyMe (Web App, React.js).\n• Designed complex UI components using Material UI, Bootstrap, and React Native Elements.",
        },
        {
          jobTitle: "Software Engineer",
          employer: "Pagelightprime Solutions Pvt Ltd",
          startDate: "01-08-2012",
          endDate: "01-04-2021",
          description:
            "• Led the development of a mobile-friendly UI for PLP.\n• Created interactive web applications using HTML, CSS, JavaScript, and React.\n• Implemented ES6+ features to improve application performance.",
        },
      ],
      educationHistory: [
        {
          courseName: "Bachelor Of IT",
          school: "Saranathan College Of Engineering",
          startDate: "01-01-2016",
          endDate: "01-01-2020",
          description:
            "Graduated with distinction in Information Technology. Focused on software development, data structures, and algorithms.",
        },
      ],
      skills: [
        {
          name: "React Native",
          proficiency: 5,
        },
        {
          name: "React",
          proficiency: 4,
        },
        {
          name: "MongoDB",
          proficiency: 3,
        },
        {
          name: "HTML and CSS",
          proficiency: 5,
        },
        {
          name: "Express and Node",
          proficiency: 4,
        },
      ],
      wantedjobtitle: "Software Engineer",
      customSections: [
        {
          title: "Certifications",
          items: [
            "AWS Certified Developer – Associate",
            "React Native Advanced Certification",
          ],
        },
        {
          title: "Languages",
          items: ["English - Fluent", "Tamil - Native"],
        },
      ],
    },
    {
      date: "2/5/2025",
      id: 3,
      firstName: "Divviya",
      email: "divviya@gmail.com",
      lastName: "C",
      phone: "7339446790",
      location: "Trichy",
      linkedin: "https://linkedin.com/in/divviya",
      professionalSummary:
        "Forward-thinking Software Engineer with a strong background in React.js and React Native. Adept at developing scalable web and mobile applications. Proven ability to work in dynamic environments and collaborate effectively in teams.",
      employmentHistory: [
        {
          jobTitle: "Software Engineer",
          employer: "Yozy Technologies LLP",
          startDate: "01-04-2021",
          endDate: "Present",
          description:
            "• Worked on various projects including Nippon Paint (Mobile App, React Native) and YozyMe (Web App, React.js).\n• Designed complex UI components using Material UI, Bootstrap, and React Native Elements.",
        },
        {
          jobTitle: "Software Engineer",
          employer: "Pagelightprime Solutions Pvt Ltd",
          startDate: "01-08-2012",
          endDate: "01-04-2021",
          description:
            "• Led the development of a mobile-friendly UI for PLP.\n• Created interactive web applications using HTML, CSS, JavaScript, and React.\n• Implemented ES6+ features to improve application performance.",
        },
      ],
      educationHistory: [
        {
          courseName: "Bachelor Of IT",
          school: "Saranathan College Of Engineering",
          startDate: "01-01-2016",
          endDate: "01-01-2020",
          description:
            "Graduated with distinction in Information Technology. Focused on software development, data structures, and algorithms.",
        },
      ],
      skills: [
        {
          name: "React Native",
          proficiency: 5,
        },
        {
          name: "React",
          proficiency: 4,
        },
        {
          name: "MongoDB",
          proficiency: 3,
        },
        {
          name: "HTML and CSS",
          proficiency: 5,
        },
        {
          name: "Express and Node",
          proficiency: 4,
        },
      ],
      wantedjobtitle: "Software Engineer",
      customSections: [
        {
          title: "Certifications",
          items: [
            "AWS Certified Developer – Associate",
            "React Native Advanced Certification",
          ],
        },
        {
          title: "Languages",
          items: ["English - Fluent", "Tamil - Native"],
        },
      ],
    },
  ]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".menu-container")) {
        setMenuOpen(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleEditResume = (resume) => {
    setSelectedResume(resume);
    dispatch(setShowFullScreenModal(true));
    dispatch(updateExtractedDetails(resume));
  };

  const toggleMenu = (id) => {
    setMenuOpen(menuOpen === id ? null : id);
  };

  const handleOpenDeleteModal = (resume) => {
    setSelectedResume(resume);
    setDeleteModalOpen(true);
    setMenuOpen(null);
  };

  const handleDelete = () => {
    setResumes(resumes.filter((resume) => resume.id !== selectedResume.id));
    setDeleteModalOpen(false);
  };

  const handleOpenDuplicateModal = (resume) => {
    setSelectedResume(resume);
    setDuplicateModalOpen(true);
    setMenuOpen(null);

    setTimeout(() => {
      const duplicatedResume = {
        ...resume,
        id: Date.now(),
      };
      setResumes([...resumes, duplicatedResume]);
      setDuplicateModalOpen(false);
    }, 3000);
  };

  const handleNewResume = () => {
    dispatch(setShowUploadModal(true));
  };

  const handleOpenShareModal = (resumeId) => {
    const baseUrl = "https://aiapply.co/resume/";
    setShareLink(`${baseUrl}${resumeId}`);
    setShareModalOpen(true);
  };

  return (
    <div className="py-8 px-6 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Resumes</h1>
            <p className="text-gray-500 text-sm">
              View, share and edit your resumes here.
            </p>
          </div>
          <button
            onClick={handleNewResume}
            className="flex items-center px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 shadow-md"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            New Resume
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {resumes.map((resume) => (
            <div
              key={resume.id}
              className="relative bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start">
                <h3 className="text-lg font-medium text-gray-900 truncate">
                  {resume.wantedjobtitle}
                </h3>
                <div className="relative menu-container">
                  <button
                    onClick={() => toggleMenu(resume.id)}
                    className="text-gray-400 hover:text-gray-500 focus:outline-none"
                  >
                    <EllipsisVerticalIcon className="h-6 w-6" />
                  </button>

                  {menuOpen === resume.id && (
                    <div className="absolute right-0 mt-2 w-40 bg-white border rounded-lg shadow-lg py-2 z-50">
                      <button
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                        onClick={() => handleOpenDeleteModal(resume)}
                      >
                        <TrashIcon className="h-5 w-5 mr-2" />
                        Remove
                      </button>
                      <button
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => handleOpenDuplicateModal(resume)}
                      >
                        <DocumentDuplicateIcon className="h-5 w-5 mr-2" />
                        Duplicate
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <p className="mt-2 text-sm text-gray-500">{resume.date}</p>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => handleOpenShareModal(resume.id)}
                  className="flex items-center justify-center w-full py-2 rounded-lg border text-gray-700 font-medium hover:bg-gray-100"
                >
                  <ShareIcon className="h-5 w-5 mr-2" />
                  Share
                </button>
                <button
                  onClick={() => handleEditResume(resume)}
                  className="flex items-center justify-center w-full py-2 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-700"
                >
                  <PencilIcon className="h-5 w-5 mr-2" />
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Transition.Root show={deleteModalOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => setDeleteModalOpen(false)}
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
                <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6">
                  <div className="sm:flex sm:items-start">
                    <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                      <TrashIcon
                        className="h-6 w-6 text-red-600"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                      <Dialog.Title
                        as="h3"
                        className="text-base font-semibold leading-6 text-gray-900"
                      >
                        Delete Resume
                      </Dialog.Title>
                      <div className="mt-2">
                        <p className="text-sm text-gray-500">
                          Are you sure you want to delete this resume? This
                          action cannot be undone.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                    <button
                      type="button"
                      className="inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 sm:ml-3 sm:w-auto"
                      onClick={handleDelete}
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
                      onClick={() => setDeleteModalOpen(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      <Transition.Root
        show={duplicateModalOpen}
        as={Fragment}
        onClose={() => {}}
      >
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => setDuplicateModalOpen(false)}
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
                    Duplicating Resume
                  </h3>
                  <p className="mt-2 text-gray-500 text-sm">
                    Please wait while we create a copy of your resume...
                  </p>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>

      <Transition.Root show={shareModalOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => setShareModalOpen(false)}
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
                <button
                  className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
                  onClick={() => setShareModalOpen(false)}
                >
                  &times;
                </button>

                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Share Your Resume
                </h3>

                <div className="flex justify-center gap-4 mb-4">
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareLink}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="https://img.icons8.com/color/48/000000/linkedin.png"
                      alt="LinkedIn"
                    />
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${shareLink}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="https://img.icons8.com/color/48/000000/facebook.png"
                      alt="Facebook"
                    />
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?url=${shareLink}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="https://img.icons8.com/color/48/000000/twitter--v1.png"
                      alt="Twitter"
                    />
                  </a>
                  <a
                    href={`https://www.reddit.com/submit?url=${shareLink}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="https://img.icons8.com/color/48/000000/reddit.png"
                      alt="Reddit"
                    />
                  </a>
                  <a
                    href={`https://api.whatsapp.com/send?text=${shareLink}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="https://img.icons8.com/color/48/000000/whatsapp.png"
                      alt="WhatsApp"
                    />
                  </a>
                </div>

                <div className="flex items-center border rounded-lg overflow-hidden">
                  <input
                    type="text"
                    value={shareLink}
                    readOnly
                    className="w-full px-3 py-2 text-gray-700 bg-gray-100 border-none"
                  />
                  <button
                    className="bg-gray-200 px-3 py-2 text-gray-900 hover:bg-gray-300"
                    onClick={() => {
                      navigator.clipboard.writeText(shareLink);
                      alert("Copied to clipboard!");
                    }}
                  >
                    Copy
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>

      <NewResumeModal />
      <ResumeDetailsModal />
    </div>
  );
}

export default Resume;
