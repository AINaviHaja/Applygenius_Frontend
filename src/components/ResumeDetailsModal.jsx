import { Fragment, useState } from "react";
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

function ResumeDetailsModal() {
  const dispatch = useDispatch();
  const { showFullScreenModal, jobTitle, extractedDetails } = useSelector(
    (state) => state.resume
  );
  const initialData = {
    "firstName": "Divviya",
    "lastName": "C",
    "email": "divviya@gmail.com",
    "phone": "7339446790",
    "location": "Trichy",
    "linkedin": "https://linkedin.com/in/divviya",
    "professionalSummary": "Forward-thinking Software Engineer with a strong background in React.js and React Native. Adept at developing scalable web and mobile applications. Proven ability to work in dynamic environments and collaborate effectively in teams.",
    "employmentHistory": [
      {
        "jobTitle": "Software Engineer",
        "employer": "Yozy Technologies LLP",
        "startDate": "01-04-2021",
        "endDate": "Present",
        "description": "• Worked on various projects including Nippon Paint (Mobile App, React Native) and YozyMe (Web App, React.js).\n• Designed complex UI components using Material UI, Bootstrap, and React Native Elements."
      },
      {
        "jobTitle": "Software Engineer",
        "employer": "Pagelightprime Solutions Pvt Ltd",
        "startDate": "01-08-2012",
        "endDate": "01-04-2021",
        "description": "• Led the development of a mobile-friendly UI for PLP.\n• Created interactive web applications using HTML, CSS, JavaScript, and React.\n• Implemented ES6+ features to improve application performance."
      }
    ],
    "educationHistory": [
      {
        "courseName": "Bachelor Of IT",
        "school": "Saranathan College Of Engineering",
        "startDate": "01-01-2016",
        "endDate": "01-01-2020",
        "description": "Graduated with distinction in Information Technology. Focused on software development, data structures, and algorithms."
      }
    ],
    "skills": [
      {
        "name": "React Native",
        "proficiency": 5
      },
      {
        "name": "React",
        "proficiency": 4
      },
      {
        "name": "MongoDB",
        "proficiency": 3
      },
      {
        "name": "HTML and CSS",
        "proficiency": 5
      },
      {
        "name": "Express and Node",
        "proficiency": 4
      }
    ],
    "wantedjobtitle": "Software Engineer",
    "customSections": [
      {
        "title": "Certifications",
        "items": ["AWS Certified Developer – Associate", "React Native Advanced Certification"]
      },
      {
        "title": "Languages",
        "items": ["English - Fluent", "Tamil - Native"]
      }
    ]
  }
  const [resumeData, setResumeData] = useState(extractedDetails||initialData);
  const [expandedSkill, setExpandedSkill] = useState(null);

  // Handle changes for inputs
  const handleChange = (key, value) => {
    setResumeData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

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
              {jobTitle || "Resume Details"}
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
                  value={resumeData?.wantedjobtitle}
                  onChange={(e) =>
                    handleChange("wantedjobtitle", e.target.value)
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
                  value={resumeData?.phone || ""}
                  onChange={(val) => handleChange("phone", val)}
                />
              </div>
              <div>
                <label className="text-sm text-gray-500">Location</label>
                <input
                  type="text"
                  value={resumeData?.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-2">
              <div>
                <label className="text-sm text-gray-500">LinkedIn URL</label>
                <input
                  type="text"
                  value={resumeData?.linkedin}
                  onChange={(e) => handleChange("linkedin", e.target.value)}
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
                value={resumeData.professionalSummary}
                onChange={(e) =>
                  handleChange("professionalSummary", e.target.value)
                }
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
              {resumeData?.employmentHistory?.map((job, index) => (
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
                    {job.jobTitle}
                  </h4>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="text-sm text-gray-500">Job Title</label>
                      <input
                        type="text"
                        value={job.jobTitle}
                        onChange={(e) =>
                          handleArrayChange(
                            "employmentHistory",
                            index,
                            "jobTitle",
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
                        value={job.employer}
                        onChange={(e) =>
                          handleArrayChange(
                            "employmentHistory",
                            index,
                            "employer",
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
                        value={job.startDate}
                        onChange={(e) =>
                          handleArrayChange(
                            "employmentHistory",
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
                        value={job.endDate || "Present"}
                        disabled={job.endDate === "Present"}
                        onChange={(e) =>
                          handleArrayChange(
                            "employmentHistory",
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
                    value={job.description}
                    onChange={(e) =>
                      handleArrayChange(
                        "employmentHistory",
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
                Education History
                <button
                  onClick={handleAddEducation}
                  className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add Education
                </button>
              </h3>
              {resumeData?.educationHistory?.map((education, index) => (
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
                    {education.courseName}
                  </h4>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="text-sm text-gray-500">
                        Course Name
                      </label>
                      <input
                        type="text"
                        value={education.courseName}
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
                        value={education.school}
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
                      {skill.name || "New Skill"}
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

            {/* Custom Sections */}
            <div className="mt-6">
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
                onClick={() => console.log("Save")}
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