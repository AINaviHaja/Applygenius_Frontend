import { Fragment, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, Transition } from "@headlessui/react";
import {
  XMarkIcon,
  CheckCircleIcon,
  TrashIcon,
  PlusIcon,
  ChevronUpIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";
import { setShowFullScreenModal } from "../store/slices/resumeSlice";
import PhoneNumberInput from "./PhoneNumberInput";
import { getAxios } from "../../api/axiosInstance";

function ResumeDetailsModal({ onClose }) {
  const dispatch = useDispatch();
  const { showFullScreenModal, jobTitle, extractedDetails } = useSelector(
    (state) => state.resume
  );
  const initialData = {
    name: "Divviya C",
    email: "divviya1999@gmail.com",
    phonenumber: "7339446790",
    linkedin: "https://linkedin.com/in/divviya",
    portfolio: "https://portfolio.com",
    currentposition: "Software Engineer",
    summary:
      "Forward-thinking React Developer specializing in development using ReactJS and React Native. Experienced in designing and implementing high-quality web UI and collaborating effectively within Agile teams.",
    skills: [
      {
        skill: "React",
      },
      {
        skill: "React Native",
      },
      {
        skill: "HTML",
      },
      {
        skill: "CSS",
      },
      {
        skill: "Node.js",
      },
      {
        skill: "Git",
      },
      {
        skill: "JIRA",
      },
    ],
    experience: [
      {
        duration: "04/2021 - Present",
        company: "Yozy Technologies LLP",
        role: "Software Engineer",
        responsibilities: [
          {
            resp: "Develop and maintain high-quality web and mobile applications using ReactJS and React Native.",
          },
          {
            resp: "Collaborate with cross-functional teams to deliver software solutions.",
          },
        ],
      },
      {
        duration: "08/2020 - 04/2021",
        company: "Pagelightprime Solutions Prvt Lmtd",
        role: "Software Engineer",
        responsibilities: [
          {
            resp: "Designed and implemented user interfaces with HTML, CSS, and JavaScript.",
          },
          {
            resp: "Participated in code reviews and provided constructive feedback.",
          },
        ],
      },
    ],
    education: [
      {
        degree: "Bachelor Of IT",
        institution: "Saranathan College Of Engineering (Anna University)",
        year: "2020",
      },
    ],
    certifications: [],
    projects: [
      {
        title: "Nippon Paint Mobile Application",
        description:
          "Developed mobile application using React Native with a focus on user experience and performance.",
        technologies: ["React Native", "Material UI"],
      },
      {
        title: "YozyMe Web Application",
        description:
          "Built a web application using ReactJs, improving functionality and user interface.",
        technologies: ["React", "CSS", "Bootstrap"],
      },
    ],
    customSections: [],
  };
  console.log(extractedDetails, "extractedDetails");
  const [resumeData, setResumeData] = useState(initialData);

  console.log(extractedDetails, resumeData, "resumeData");
  const [expandedSkill, setExpandedSkill] = useState(null);

  useEffect(() => {
    const data = {
      ...extractedDetails,
      customSections: extractedDetails?.customSections ?? [],
      // skills: extractedDetails?.skills?.map((skill) => ({
      //   name: skill,
      //   proficiency: 1,
      // })),
    };
    setResumeData(data);
    // setResumeData(data)
  }, [extractedDetails]);
  // Handle changes for inputs
  const handleChange = (key, value) => {
    setResumeData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  console.log(extractedDetails, resumeData, "extracted Details");

  // Handle changes for arrays (employment history, skills)
  const handleArrayChange = (section, index, key, value) => {
    setResumeData((prev) => {
      const updatedArray = [...prev[section]];
      updatedArray[index] = { ...updatedArray[index], [key]: value };
      return { ...prev, [section]: updatedArray };
    });
  };

  const handleAddSkill = () => {
    setResumeData((prev) => ({
      ...prev,
      skills: [...(prev.skills || []), { name: "", proficiency: 4 }], // Default to "Proficient"
    }));
  };

  // Add new employment history entry
  const handleAddEmployment = () => {
    setResumeData((prev) => ({
      ...prev,
      employmentHistory: [
        ...(prev.employmentHistory || []),
        {
          jobTitle: "",
          employer: "",
          startDate: "",
          endDate: "",
          description: "",
        },
      ],
    }));
  };

  // Delete an employment history entry
  const handleDeleteEmployment = (index) => {
    setResumeData((prev) => {
      const updatedArray = [...prev.employmentHistory];
      updatedArray.splice(index, 1);
      return { ...prev, employmentHistory: updatedArray };
    });
  };

  // Add new education history entry
  const handleAddEducation = () => {
    setResumeData((prev) => ({
      ...prev,
      educationHistory: [
        ...(prev.educationHistory || []),
        {
          courseName: "",
          school: "",
          startDate: "",
          endDate: "",
          description: "",
        },
      ],
    }));
  };

  // Delete an education history entry
  const handleDeleteEducation = (index) => {
    setResumeData((prev) => {
      const updatedArray = [...prev.educationHistory];
      updatedArray.splice(index, 1);
      return { ...prev, educationHistory: updatedArray };
    });
  };

  // Delete a skill
  const handleDeleteSkill = (index) => {
    setResumeData((prev) => {
      const updatedArray = [...prev.skills];
      updatedArray.splice(index, 1);
      return { ...prev, skills: updatedArray };
    });
  };

  // Generate unique ID
  const generateId = () => Math.floor(Math.random() * 1000000);

  // Add a new custom section
  const handleAddCustomSection = () => {
    setResumeData((prev) => ({
      ...prev,
      customSections: [
        ...prev.customSections,
        { id: generateId(), title: "New Section", items: [] }, // New section with empty items
      ],
    }));
  };

  // Delete a custom section
  const handleDeleteCustomSection = (sectionId) => {
    setResumeData((prev) => ({
      ...prev,
      customSections: prev.customSections.filter(
        (section) => section.id !== sectionId
      ),
    }));
  };

  // Edit section title
  const handleEditSectionTitle = (sectionId, newTitle) => {
    setResumeData((prev) => ({
      ...prev,
      customSections: prev.customSections.map((section) =>
        section.id === sectionId ? { ...section, title: newTitle } : section
      ),
    }));
  };

  // Add an item to a section
  const handleAddCustomItem = (sectionId) => {
    setResumeData((prev) => ({
      ...prev,
      customSections: prev.customSections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              items: [
                ...section.items,
                {
                  name: "",
                  location: "",
                  startDate: "",
                  endDate: "",
                  description: "",
                },
              ],
            }
          : section
      ),
    }));
  };

  // Delete an item from a section
  const handleDeleteCustomItem = (sectionId, itemIndex) => {
    setResumeData((prev) => ({
      ...prev,
      customSections: prev.customSections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              items: section.items.filter((_, i) => i !== itemIndex),
            }
          : section
      ),
    }));
  };

  // Handle changes to items inside a section
  const handleItemChange = (sectionId, itemIndex, key, value) => {
    setResumeData((prev) => ({
      ...prev,
      customSections: prev.customSections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              items: section.items.map((item, i) =>
                i === itemIndex ? { ...item, [key]: value } : item
              ),
            }
          : section
      ),
    }));
  };

  // Toggle accordion for skills
  const toggleSkillAccordion = (index) => {
    setExpandedSkill(expandedSkill === index ? null : index);
  };

  const handleClose = () => {
    dispatch(setShowFullScreenModal(false));
  };

  const handleLocationChange = (field, value) => {
    setResumeData((prev) => ({
      ...prev,
      location: {
        ...prev.location, // Preserve existing fields
        [field]: value, // Update specific field
      },
    }));
  };

  const handleSave = () => {
    console.log(resumeData, "resume data");
    getAxios("patchcv", "patch", resumeData, false)
      .then((res) => {
        console.log(res.data);
        dispatch(setShowFullScreenModal(false));
        onClose();
        alert("Data saved successfully");
      })
      .catch((e) => {
        console.log(e);
      });
  };
  console.log(resumeData, "resume data");
  return (
    <Transition.Root show={showFullScreenModal} as={Fragment}>
      <Dialog
        as="div"
        className="fixed inset-0 z-50 flex items-center justify-center"
        onClose={handleClose}
      >
        <Transition.Child
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="relative z-50 w-full max-w-5xl mx-auto bg-white rounded-lg shadow-xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-50">
            <h2 className="text-xl font-semibold text-gray-900">
              {extractedDetails?.appliedJobTitle || "Resume Details"}
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Resume Score Progress */}
          <div className="px-6 py-3 bg-gray-100 border-b flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircleIcon className="h-6 w-6 text-green-500" />
              <span className="text-green-600 font-medium text-sm">
                100% Resume Score
              </span>
            </div>
          </div>

          {console.log(resumeData, "resume data")}
          {/* Fixed Height with Scrolling */}
          <div className="px-6 py-4 h-[70vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900">
              Personal Details
            </h3>
            <div className="grid grid-cols-2 gap-4 mt-2">
              <div>
                <label className="text-sm text-gray-500">
                  Wanted Job Title
                </label>
                <input
                  type="text"
                  value={resumeData?.appliedJobTitle}
                  onChange={(e) =>
                    handleChange("appliedJobTitle", e.target.value)
                  }
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <div>
                <label className="text-sm text-gray-500">First Name</label>
                <input
                  type="text"
                  value={resumeData?.firstName}
                  onChange={(e) => handleChange("firstName", e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-2">
              <div>
                <label className="text-sm text-gray-500">Last Name</label>
                <input
                  type="text"
                  value={resumeData?.lastName}
                  onChange={(e) => handleChange("lastName", e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <div>
                <label className="text-sm text-gray-500">Email</label>
                <input
                  type="text"
                  value={resumeData?.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-2">
              <div>
                <PhoneNumberInput
                  value={resumeData?.phoneNumber || ""}
                  onChange={(val) => handleChange("phone", val)}
                />
              </div>
              <div>
                <label className="text-sm text-gray-500">LinkedIn URL</label>
                <input
                  type="text"
                  value={resumeData?.linkedinProfile}
                  onChange={(e) => handleChange("linkedin", e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-2">
              <div>
                <label className="text-sm text-gray-500">Address</label>
                <input
                  type="text"
                  value={resumeData?.location?.address}
                  onChange={(e) =>
                    handleLocationChange("address", e.target.value)
                  }
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <div>
                <label className="text-sm text-gray-500">City</label>
                <input
                  type="text"
                  value={resumeData?.location?.city}
                  onChange={(e) => handleLocationChange("city", e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-2">
              <div>
                <label className="text-sm text-gray-500">Country</label>
                <input
                  type="text"
                  value={resumeData?.location?.country}
                  onChange={(e) =>
                    handleLocationChange("country", e.target.value)
                  }
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <div>
                <label className="text-sm text-gray-500">Postcode</label>
                <input
                  type="text"
                  value={resumeData?.location?.postcode}
                  onChange={(e) =>
                    handleLocationChange("postcode", e.target.value)
                  }
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            </div>

            {/* Professional Summary */}
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Professional Summary
              </h3>
              <textarea
                value={resumeData.summary}
                onChange={(e) => handleChange("summary", e.target.value)}
                className="mt-2 w-full p-3 border rounded-md h-24"
              />
            </div>
            {/* Employment History */}
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                Employment History
                <button
                  onClick={handleAddEmployment}
                  className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add Job
                </button>
              </h3>
              {console.log(resumeData, "experience data")}
              {resumeData?.experience?.map((job, index) => (
                <div
                  key={`employment-${index}`}
                  className="mt-4 p-4 bg-gray-100 rounded-lg shadow relative"
                >
                  <button
                    onClick={() => handleDeleteEmployment(index)}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                  <h4 className="text-indigo-600 font-semibold text-lg">
                    {job.position}
                  </h4>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="text-sm text-gray-500">Job Title</label>
                      <input
                        type="text"
                        value={job.position}
                        onChange={(e) =>
                          handleArrayChange(
                            "employmentHistory",
                            index,
                            "position",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">Employer</label>
                      <input
                        type="text"
                        value={job.companyName}
                        onChange={(e) =>
                          handleArrayChange(
                            "employmentHistory",
                            index,
                            "companyName",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="text-sm text-gray-500">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={job.from || ""}
                        onChange={(e) =>
                          handleArrayChange(
                            "employmentHistory",
                            index,
                            "from",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">End Date</label>
                      <input
                        type="date"
                        value={job.to || "Present"}
                        disabled={job.to === "Present"}
                        onChange={(e) =>
                          handleArrayChange(
                            "experience",
                            index,
                            "to",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  </div>
                  <label className="text-sm text-gray-500 mt-3">
                    Description
                  </label>
                  <textarea
                    value={job.responsibilities}
                    onChange={(e) =>
                      handleArrayChange(
                        "experience",
                        index,
                        "responsibilities",
                        e.target.value
                      )
                    }
                    className="mt-2 w-full p-3 border rounded-md h-24"
                  />
                </div>
              ))}
            </div>
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                Education History
                <button
                  onClick={handleAddEducation}
                  className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add Education
                </button>
              </h3>
              {resumeData?.education?.map((education, index) => (
                <div
                  key={`education-${index}`}
                  className="mt-4 p-4 bg-gray-100 rounded-lg shadow relative"
                >
                  <button
                    onClick={() => handleDeleteEducation(index)}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                  <h4 className="text-indigo-600 font-semibold text-lg">
                    {education.degree}
                  </h4>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="text-sm text-gray-500">
                        Course Name
                      </label>
                      <input
                        type="text"
                        value={education.degree}
                        onChange={(e) =>
                          handleArrayChange(
                            "educationHistory",
                            index,
                            "courseName",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">School</label>
                      <input
                        type="text"
                        value={education.institution}
                        onChange={(e) =>
                          handleArrayChange(
                            "educationHistory",
                            index,
                            "school",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="text-sm text-gray-500">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={education.startDate}
                        onChange={(e) =>
                          handleArrayChange(
                            "educationHistory",
                            index,
                            "startDate",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">End Date</label>
                      <input
                        type="date"
                        value={education.endDate || "Present"}
                        disabled={education.endDate === "Present"}
                        onChange={(e) =>
                          handleArrayChange(
                            "educationHistory",
                            index,
                            "endDate",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  </div>
                  <label className="text-sm text-gray-500 mt-3">
                    Description
                  </label>
                  <textarea
                    value={education.description}
                    onChange={(e) =>
                      handleArrayChange(
                        "educationHistory",
                        index,
                        "description",
                        e.target.value
                      )
                    }
                    className="mt-2 w-full p-3 border rounded-md h-24"
                  />
                </div>
              ))}
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                Projects
                <button
                  onClick={handleAddEducation}
                  className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add Project
                </button>
              </h3>
              {resumeData?.projects?.map((project, index) => (
                <div
                  key={`education-${index}`}
                  className="mt-4 p-4 bg-gray-100 rounded-lg shadow relative"
                >
                  <button
                    onClick={() => handleDeleteEducation(index)}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                  <h4 className="text-indigo-600 font-semibold text-lg">
                    {project.title}
                  </h4>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="text-sm text-gray-500">Title</label>
                      <input
                        type="text"
                        value={project.title}
                        onChange={(e) =>
                          handleArrayChange(
                            "projects",
                            index,
                            "title",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    {/* <div>
                      <label className="text-sm text-gray-500">School</label>
                      <input
                        type="text"
                        value={project.school}
                        onChange={(e) =>
                          handleArrayChange(
                            "educationHistory",
                            index,
                            "school",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div> */}
                  </div>
                  {/* <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="text-sm text-gray-500">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={education.startDate}
                        onChange={(e) =>
                          handleArrayChange(
                            "educationHistory",
                            index,
                            "startDate",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">End Date</label>
                      <input
                        type="date"
                        value={education.endDate || "Present"}
                        disabled={education.endDate === "Present"}
                        onChange={(e) =>
                          handleArrayChange(
                            "educationHistory",
                            index,
                            "endDate",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  </div> */}
                  <label className="text-sm text-gray-500 mt-3">
                    Description
                  </label>
                  <textarea
                    value={project.description}
                    onChange={(e) =>
                      handleArrayChange(
                        "projects",
                        index,
                        "description",
                        e.target.value
                      )
                    }
                    className="mt-2 w-full p-3 border rounded-md h-24"
                  />
                </div>
              ))}
            </div>

            {/* Skills Section with Proficiency Slider */}

            {/* Skills Section */}
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                Skills
                <button
                  onClick={handleAddSkill}
                  className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add Skill
                </button>
              </h3>
              <p className="text-sm text-gray-500">
                Highlight your top 5 skills that align with the job
                requirements.
              </p>
              {console.log(resumeData?.skills, "check skills")}
              {resumeData?.skills?.map((skill, index) => (
                <div
                  key={`skill-${index}`}
                  className="mt-4 bg-white border rounded-md shadow"
                >
                  {/* Skill Name (Accordion Header) */}
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer"
                    onClick={() => toggleSkillAccordion(index)}
                  >
                    <h4 className="text-lg font-semibold text-gray-900">
                      {skill?.name || "New Skill"}
                    </h4>
                    <div className="flex items-center space-x-3">
                      {expandedSkill === index ? (
                        <ChevronUpIcon className="w-5 h-5 text-gray-500" />
                      ) : (
                        <ChevronDownIcon className="w-5 h-5 text-gray-500" />
                      )}
                      <button
                        onClick={() => handleDeleteSkill(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Accordion Content (Proficiency Slider) */}
                  {expandedSkill === index && (
                    <div className="p-4 border-t">
                      {/* Skill Name Input */}
                      <div className="mb-3">
                        <label className="text-sm text-gray-500">
                          Skill Name
                        </label>
                        <input
                          type="text"
                          value={skill.name}
                          onChange={(e) =>
                            handleArrayChange(
                              "skills",
                              index,
                              "name",
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 border rounded-md"
                        />
                      </div>

                      {/* Proficiency Slider */}
                      <div>
                        <label className="text-sm text-gray-500">
                          Proficiency Level
                        </label>
                        <div className="relative mt-1">
                          <input
                            type="range"
                            min="1"
                            max="5"
                            value={skill.proficiency}
                            onChange={(e) =>
                              handleArrayChange(
                                "skills",
                                index,
                                "proficiency",
                                Number(e.target.value)
                              )
                            }
                            className="w-full"
                          />
                          <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>Beginner</span>
                            <span>Intermediate</span>
                            <span>Advanced</span>
                            <span>Expert</span>
                            <span>Proficient</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            {/* Fixed Height with Scrolling */}

            {/* <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                Certifications
                <button
                  onClick={handleAddEducation}
                  className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add Certificate
                </button>
              </h3>
              {resumeData?.certifications?.map((certificate, index) => (
                <div
                  key={`project-${index}`}
                  className="mt-4 p-4 bg-gray-100 rounded-lg shadow relative"
                >
                  <button
                    onClick={() => handleDeleteEducation(index)}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                  <h4 className="text-indigo-600 font-semibold text-lg">
                    {certificate.name}
                  </h4>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="text-sm text-gray-500">
                        Certificate Name
                      </label>
                      <input
                        type="text"
                        value={certificate.name}
                        onChange={(e) =>
                          handleArrayChange(
                            "certifications",
                            index,
                            "name",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">
                        Insititution
                      </label>
                      <input
                        type="text"
                        value={certificate.institution}
                        onChange={(e) =>
                          handleArrayChange(
                            "certifications",
                            index,
                            "institution",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="text-sm text-gray-500">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={certificate.startDate}
                        onChange={(e) =>
                          handleArrayChange(
                            "certifications",
                            index,
                            "startDate",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">End Date</label>
                      <input
                        type="date"
                        value={certificate.endDate || "Present"}
                        disabled={certificate.endDate === "Present"}
                        onChange={(e) =>
                          handleArrayChange(
                            "certifications",
                            index,
                            "endDate",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  </div>
                  <label className="text-sm text-gray-500 mt-3">
                    Description
                  </label>
                  <textarea
                    value={certificate.description}
                    onChange={(e) =>
                      handleArrayChange(
                        "certifications",
                        index,
                        "description",
                        e.target.value
                      )
                    }
                    className="mt-2 w-full p-3 border rounded-md h-24"
                  />
                </div>
              ))}
            </div> */}

            {/* <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                Certifications
                <button
                  onClick={handleAddEducation}
                  className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add Certificate
                </button>
              </h3>
              {resumeData?.certifications?.map((certificate, index) => (
                <div
                  key={`project-${index}`}
                  className="mt-4 p-4 bg-gray-100 rounded-lg shadow relative"
                >
                  <button
                    onClick={() => handleDeleteEducation(index)}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                  <h4 className="text-indigo-600 font-semibold text-lg">
                    {certificate.name}
                  </h4>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="text-sm text-gray-500">
                        Certificate Name
                      </label>
                      <input
                        type="text"
                        value={certificate.name}
                        onChange={(e) =>
                          handleArrayChange(
                            "certifications",
                            index,
                            "name",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">
                        Insititution
                      </label>
                      <input
                        type="text"
                        value={certificate.institution}
                        onChange={(e) =>
                          handleArrayChange(
                            "certifications",
                            index,
                            "institution",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="text-sm text-gray-500">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={certificate.startDate}
                        onChange={(e) =>
                          handleArrayChange(
                            "certifications",
                            index,
                            "startDate",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">End Date</label>
                      <input
                        type="date"
                        value={certificate.endDate || "Present"}
                        disabled={certificate.endDate === "Present"}
                        onChange={(e) =>
                          handleArrayChange(
                            "certifications",
                            index,
                            "endDate",
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  </div>
                  <label className="text-sm text-gray-500 mt-3">
                    Description
                  </label>
                  <textarea
                    value={certificate.description}
                    onChange={(e) =>
                      handleArrayChange(
                        "certifications",
                        index,
                        "description",
                        e.target.value
                      )
                    }
                    className="mt-2 w-full p-3 border rounded-md h-24"
                  />
                </div>
              ))}
            </div> */}
            {/* Custom Sections */}
            <div className="mt-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                Custom Sections
                <button
                  onClick={handleAddCustomSection}
                  className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add Custom Section
                </button>
              </h3>

              {resumeData.customSections.map((section) => (
                <div
                  key={`custom-section-${section.id}`}
                  className="mt-4 p-4 bg-gray-100 rounded-lg shadow relative"
                >
                  {/* Section Title */}
                  <div className="flex items-center justify-between">
                    <input
                      type="text"
                      value={section.title}
                      onChange={(e) =>
                        handleEditSectionTitle(section.id, e.target.value)
                      }
                      className="w-full px-3 py-2 border rounded-md text-lg font-semibold"
                    />
                    <button
                      onClick={() => handleDeleteCustomSection(section.id)}
                      className="text-red-500 hover:text-red-700 ml-3"
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Items List */}
                  {section.items.map((item, itemIndex) => (
                    <div
                      key={`custom-item-${section.id}-${itemIndex}`}
                      className="mt-4 p-4 bg-white border rounded-md"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-indigo-600 font-semibold text-lg">
                          {item.name || "New Item"}
                        </h4>
                        <button
                          onClick={() =>
                            handleDeleteCustomItem(section.id, itemIndex)
                          }
                          className="text-red-500 hover:text-red-700"
                        >
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-2">
                        <input
                          type="text"
                          placeholder="Activity Name"
                          value={item.name}
                          onChange={(e) =>
                            handleItemChange(
                              section.id,
                              itemIndex,
                              "name",
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 border rounded-md"
                        />
                        <input
                          type="text"
                          placeholder="Location"
                          value={item.location}
                          onChange={(e) =>
                            handleItemChange(
                              section.id,
                              itemIndex,
                              "location",
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 border rounded-md"
                        />
                        <input
                          type="date"
                          placeholder="Start Date"
                          value={item.startDate}
                          onChange={(e) =>
                            handleItemChange(
                              section.id,
                              itemIndex,
                              "startDate",
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 border rounded-md"
                        />
                        <input
                          type="date"
                          placeholder="End Date"
                          value={item.endDate}
                          onChange={(e) =>
                            handleItemChange(
                              section.id,
                              itemIndex,
                              "endDate",
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 border rounded-md"
                        />
                      </div>
                      <label className="text-sm text-gray-500 mt-3">
                        Description
                      </label>
                      <textarea
                        value={item.description}
                        onChange={(e) =>
                          handleItemChange(
                            section.id,
                            itemIndex,
                            "description",
                            e.target.value
                          )
                        }
                        className="mt-2 w-full p-3 border rounded-md h-24"
                      />
                    </div>
                  ))}

                  {/* Add Item Button */}
                  <button
                    onClick={() => handleAddCustomItem(section.id)}
                    className="mt-3 px-3 py-1 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    <PlusIcon className="h-4 w-4 mr-1" />
                    Add Item
                  </button>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="flex justify-end p-4 border-t bg-gray-50">
              <button
                onClick={() => handleSave()}
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700"
              >
                Save & Close
              </button>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

export default ResumeDetailsModal;
