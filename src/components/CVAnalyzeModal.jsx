import { Fragment, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, Transition } from "@headlessui/react";
import {
  XMarkIcon,
  CheckCircleIcon,
  TrashIcon,
  PlusIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  ArrowUturnLeftIcon,
  ArrowDownTrayIcon,
  Squares2X2Icon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import {
  setShowAnalyzeScreenModal,
  setShowFullScreenModal,
  updateExtractedDetails,
} from "../store/slices/resumeSlice";
import PhoneNumberInput from "./PhoneNumberInput";
import { getAxios } from "../../api/axiosInstance";
import {
  ArrowUpCircleIcon,
  SparklesIcon,
  TagIcon,
  Cpu,
  Briefcase,
  FileText,
} from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import HtmlPreview from "./htmlPreview";
import { message, Progress, Tooltip } from "antd";
import checkPerformAction from "./checkPerformAction";
import {
  setShowPricing,
  setSubscriptionDetails,
} from "../store/slices/subscriptionSlice";
import { LockClosedIcon } from "@heroicons/react/24/solid";
import axios from "axios";
import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import CoverLetter from "./CoverLetter";
import {
  setData,
  setJobData,
  setJobError,
  setJobIsLoading,
  setJobLoading,
  setRestrictEdit,
  setSelectedApplicationKit,
} from "../store/slices/applicationKitSlice";
import Cookies from "js-cookie";
import AtsScorePanel from "./KitDetails/AtsScorePanel";
import SuggestionsPanel from "./KitDetails/SuggestionPanel";
import TestCheckbox from "./KitDetails/TestCheckbox";
import ResumeDisplay from "./KitDetails/ResumeDisplay";
import posthog from "posthog-js";
import { trackTailoredResumeGenerated } from "../utils/eventTracking";

function CVAnalyzeModal({ onClose }) {
  const dispatch = useDispatch();
  const {
    showFullScreenModal,
    jobTitle,
    extractedDetails,
    templateName,
    showAnalyzeScreenModal,
    analyzedData,
  } = useSelector((state) => state.resume);
  const { userProfileInfo } = useSelector((state) => state.auth);
  const { data, jobData } = useSelector((state) => state.applicationKit);
  const { planDetails } = useSelector((state) => state.landing);
  const { subscriptionDetails } = useSelector((state) => state.subscription);
  const [submitDisable, setSubmitDisable] = useState(false);
  const [checkedList, setCheckedList] = useState([]);
  const [errMessage, setErrMessage] = useState("");
  const initialData = {
    firstName: "",
    lastName: "",
    appliedJobTitle: "",
    email: "",
    location: {
      address: "",
      city: "",
      country: "",
      postcode: "",
    },
    phoneNumber: "",
    linkedinProfile: "",
    blog: "",
    portfolio: "",
    twitterProfile: "",
    currentPosition: "",
    summary: "",
    skills: [
      {
        name: "",
        proficiency: "5",
      },
    ],
    experience: [
      {
        from: "",
        companyName: "",
        to: "",
        position: "",
        keyAchievements: "",
      },
    ],
    education: [
      {
        degree: "",
        institution: "",
        from: "",
        to: "",
        city: "",
        region: "",
        description: "",
      },
    ],
    certifications: [],
    projects: [
      {
        title: "",
        description: "",
        technologies: [],
      },
    ],
    communication: "",
    leadership: "",
    references: "",
    awardsandAcknowledgements: [],
    address: "",
    customSections: [],
  };

  const [resumeData, setResumeData] = useState(initialData);
  const [expandedSkill, setExpandedSkill] = useState(null);
  const [baseTemplate, setBaseTemplate] = useState("");
  const [template, setTemplate] = useState("");
  const templateRef = useRef(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(null);
  const [pdfDownloading, setPdfDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState("resume");
  const [textInput, setTextInput] = useState("");
  const [hasChanges, setHasChanges] = useState(false);
  const [regenerateDisable, setRegenerateDisable] = useState(false);
  const [coverLetter, setCoverLetter] = useState(
    Array.isArray(data?.coverLetter) ? data?.coverLetter : []
  );
  const [cvType, setCvType] = useState("standard");
  const [showCVTypeModal, setShowCVTypeModal] = useState(false);

  console.log(analyzedData, "analyzed data");
  useEffect(() => {
    fetch(`/templates/${resumeData?.templatename || "htmltemplate"}.html`)
      .then((response) => response.text())
      .then((html) => {
        setBaseTemplate(html);
      })
      .catch((error) => console.error("Error loading template:", error));
  }, [resumeData]);

  // useEffect(() => {
  //   if (templateRef.current) {
  //     templateRef.current.innerHTML = ""; // ✅ Clear previous content
  //   }
  // }, [template]);

  const fetchTemplate = async () => {
    let processedHtml = await HtmlPreview(resumeData, userProfileInfo);
    // console.log(templateName, "template name 117");
    setTemplate(processedHtml);
  };

  // Process and update the HTML template whenever the base template or resume data changes.
  useEffect(() => {
    if (!baseTemplate) return;

    fetchTemplate(); // Call the async function inside useEffect
    // console.log("html preview fetch called");
  }, [baseTemplate, resumeData]);

  const normalizeLocation = (loc) => {
    if (!loc) return "";

    // Case 1: already a "city, country" string
    if (typeof loc === "string") {
      return loc;
    }

    // Case 2: location is an object
    if (typeof loc === "object") {
      const city = loc.city || "";
      const country = loc.country || "";
      return `${city}${city && country ? ", " : ""}${country}`;
    }

    return "";
  };

  console.log(analyzedData, "analyzed data in use effect");
  useEffect(() => {
    if (analyzedData?.Cv_data) {
      const location = userProfileInfo?.profile?.location;
      setTimeout(() => {
        setResumeData({
          ...analyzedData?.Cv_data,
          appliedJobTitle:
            analyzedData?.Cv_data?.appliedJobTitle ||
            analyzedData?.appliedjobtitle,
          currentposition: analyzedData?.Cv_data?.jobTitle,
          firstName:
            analyzedData?.Cv_data?.firstName ||
            userProfileInfo?.profile?.firstName ||
            "",
          lastName:
            analyzedData?.Cv_data?.lastName ||
            userProfileInfo?.profile?.lastName ||
            "",
          phoneNumber:
            analyzedData?.Cv_data?.phoneNumber ||
            userProfileInfo?.profile?.phoneNumber ||
            "",
          customSections: analyzedData?.Cv_data?.customSections ?? [],
          location: {
            address: analyzedData?.Cv_data?.location?.address,
            city: analyzedData?.Cv_data?.location?.city || "",
            country: analyzedData?.Cv_data?.location?.country || "",
            postcode: analyzedData?.Cv_data?.location?.postcode,
          },
          linkedinProfile:
            resumeData?.linkedinProfile ||
            userProfileInfo?.profile?.linkedinProfile ||
            "",
          templatename: analyzedData?.Cv_data?.templatename || "",
        });
      }, 50);
    }
  }, [analyzedData?.Cv_data]);

  console.log(resumeData, "expanded skill");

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
      experience: [
        ...(prev.experience || []),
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
    // console.log(resumeData, "employment history 206");
    setResumeData((prev) => {
      // console.log(prev.experience, "employment history");
      // Ensure employmentHistory exists and is an array before updating
      const updatedArray = [...(prev.experience || [])];

      if (updatedArray.length > 0) {
        updatedArray.splice(index, 1); // Remove item at index
      }

      return {
        ...prev,
        experience: updatedArray.length ? updatedArray : [], // Ensure it's always an array
      };
    });
  };

  // Add new education history entry
  const handleAddEducation = (e) => {
    if (e) {
      e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
    }

    setResumeData((prev) => ({
      ...prev,
      education: [
        ...(prev.education || []),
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
      // Ensure educationHistory exists and is an array before updating
      const updatedArray = [...(prev.education || [])];

      if (updatedArray.length > 0) {
        updatedArray.splice(index, 1); // Remove item at index
      }

      return {
        ...prev,
        education: updatedArray.length ? updatedArray : [], // Ensure it's always an array
      };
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
        ...(prev.customSections || []),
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
    // Remove the history entry when closing
    if (window.history.state?.modalOpen) {
      window.history.back();
    }
    dispatch(setShowAnalyzeScreenModal(false));
    onClose();
  };

  // Handle browser back button
  useEffect(() => {
    if (showAnalyzeScreenModal) {
      // Push a new state when modal opens
      window.history.pushState({ modalOpen: true }, "");

      const handlePopState = (event) => {
        // Close modal when back button is pressed
        dispatch(setShowAnalyzeScreenModal(false));
        if (onClose) onClose();
      };

      window.addEventListener("popstate", handlePopState);

      return () => {
        window.removeEventListener("popstate", handlePopState);
      };
    }
  }, [showAnalyzeScreenModal, dispatch, onClose]);

  // Handle changes for text inputs
  const handleChange = (key, value) => {
    setResumeData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Handle array changes (like experience, skills, etc.)
  const handleArrayChange = (section, index, key, value) => {
    setResumeData((prev) => {
      const updatedArray = [...(prev[section] || [])];
      if (!updatedArray[index]) {
        updatedArray[index] = {};
      }
      updatedArray[index] = { ...updatedArray[index], [key]: value };
      return { ...prev, [section]: updatedArray };
    });
  };

  // Handle skills change
  const handleSkillsChange = (index, key, value) => {
    setResumeData((prev) => {
      const updatedSkills = [...(prev.skills || [])];
      if (!updatedSkills[index]) {
        updatedSkills[index] = {};
      }
      updatedSkills[index] = { ...updatedSkills[index], [key]: value };
      return { ...prev, skills: updatedSkills };
    });
  };

  // Handle location change
  const handleLocationChange = (field, value) => {
    setResumeData((prev) => ({
      ...prev,
      location: {
        ...(prev.location || {}),
        [field]: value,
      },
    }));
  };

  const generateAISummary = async () => {
    setLoadingSummary(true); // ✅ Show loading state
    try {
      const response = await getAxios(
        "summary",
        "post",
        { summary: resumeData.summary },
        false
      );
      message.success("Summary regenerated successfully");
      setResumeData((prev) => ({
        ...prev,
        summary: response?.[0].summary, // ✅ Update summary with API response
      }));
    } catch (error) {
      console.error("Error generating summary:", error);
      message.error("Failed to generate AI summary. Please try again.");
    } finally {
      setLoadingSummary(false); // ✅ Remove loading state
    }
  };

  const handleGenerateAchievements = async (index, achievements) => {
    try {
      setLoadingIndex(index); // Set loading state
      const response = await await getAxios(
        "expe",
        "post",
        { experience: achievements },
        false
      );
      message.success("Achievements regenerated successfully");
      setResumeData((prev) => {
        const updatedExperience = prev.experience.map((exp, expIndex) =>
          expIndex === index
            ? {
                ...exp,
                keyAchievements: response?.[0]?.keyAchievements, // API response
              }
            : exp
        );

        return { ...prev, experience: updatedExperience };
      });

      setLoadingIndex(null); // Reset loading state
    } catch (error) {
      console.error("Error generating achievements:", error);
      setLoadingIndex(null);
      message.error("Error generating achievements");
    }
  };
  // console.log(resumeData, "resume Data");
  const canSelectTemplate = checkPerformAction(
    planDetails,
    subscriptionDetails,
    "selectTemplate"
  );

  const userid = Cookies.get("userid");

  // const handleSaveCoverLetter = async () => {
  //   setSubmitDisable(true);
  //   try {
  //     const postData = {
  //       appkitid: data?.application_kit_id,
  //       coverLetter: coverLetter,
  //     };
  //     await getAxios("patchCL", "patch", postData, false)
  //       .then(async (res) => {
  //         await refreshApplications();
  //         setSubmitDisable(false);
  //         // await handleClose();
  //         dispatch(
  //           setData({
  //             ...data, // Spread the current state
  //             coverLetter: res?.[0]?.coverLetter, // Update only coverLetter
  //           })
  //         );
  //         message.success("Cover letter saved successfully!");
  //         setHasChanges(false);
  //       })
  //       .catch((e) => {
  //         console.log(e);
  //       });
  //   } catch (error) {
  //     console.error("Error saving cover letter:", error);
  //   }
  // };

  const refreshApplications = () => {
    let data = {
      userid: userid,
    };

    // Call API with GET method using query parameters
    getAxios("get-appkit", "post", data, false)
      .then((res1) => {
        if (res1?.length > 0 && Object.keys(res1[0]).length > 0) {
          const reversedRes = [...res1].reverse(); // ✅ make a shallow copy and reverse
          dispatch(setJobData(reversedRes)); // ✅ dispatch reversed data
          dispatch(setJobLoading(false));
        } else {
          dispatch(setJobLoading(false));
          // dispatch(setJobError(e?.message || "Something went wrong"));
        }
      })
      .catch((err) => {
        dispatch(setJobLoading(false));
        dispatch(setJobError(err?.message || "Something went wrong"));
        // message.error("Error on getting application kit data");
      });
  };
  console.log(resumeData, "resume missing keyword");
  const formattedSuggestions = Object.entries(
    analyzedData?.suggestions || {}
  ).map(([type, description]) => ({
    title:
      type === "summary"
        ? "Improve Summary"
        : type === "experience"
        ? "Showcase Experience"
        : type === "skills"
        ? "Highlight Skills"
        : type === "education"
        ? "Highlight Education"
        : "Suggestion",
    type,
    description,
  }));

  console.log(
    checkedList,
    formattedSuggestions,
    checkedList.map((index) => formattedSuggestions[index]?.type),
    "check analyzed data"
  );

  const refreshJob = () => {
    let data = JSON.stringify({
      userid: userid,
    });
    dispatch(setShowAnalyzeScreenModal(false));

    // Call API with GET method using query parameters
    getAxios("get-appkit", "post", data, false)
      .then((res) => {
        if (res?.length > 0 && Object.keys(res[0]).length > 0) {
          const reversedRes = [...res].reverse(); // ✅ make a shallow copy and reverse
          dispatch(setJobData(reversedRes)); // ✅ dispatch reversed data
          dispatch(setJobLoading(false));
          dispatch(setJobIsLoading(false));
        } else {
          dispatch(setJobLoading(false));
          dispatch(setJobIsLoading(false));

          // dispatch(setJobError(e?.message || "Something went wrong"));
        }
      })
      .catch((e) => {
        dispatch(setJobLoading(false));
        dispatch(setJobIsLoading(false));

        message.error("Error on getting job");
      });
  };
  const checkdata = [
    {
      userId: "67ecc8d4cd6ec8655ab8a0ad",
      Application_id: "68108959cd6ec8655ab8a21b",
      firstName: "DIVVIYA",
      lastName: "C",
      appliedJobTitle: null,
      email: "divviya1999@gmail.com",
      location: {
        address:
          "Plot No-1, Ambaal Colony, R.M.S Colony Extension, Karumandapam",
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
        "Forward-thinking Software Engineer with background working productively in dynamic environments. Fluent in React Js, MongoDB, NodeJS, ExpressJS (MERN) and React Native programming languages used to develop software within IT. Proud team player focused on achieving project objectives with speed and accuracy",
      skills: [
        "React Native",
        "React",
        "Mongo DB",
        "HTML",
        "CSS",
        "Express",
        "Node",
      ],
      experience: [
        {
          companyName: "Yozy Technologies LLP",
          position: "Software Engineer",
          from: "04/2021",
          to: "Present",
          keyAchievements: [
            "Developed and maintained high-quality web applications using React.js and Node.js with TypeScript, leading to a 30% increase in application performance through optimized code architecture and design, showcasing strong proficiency in web technologies.",
            "Designed and implemented responsive mobile applications using React Native, enhancing user engagement metrics by 30% by integrating innovative features such as camera access and seamless Microsoft login integration, demonstrating effective use of modern frameworks.",
            "Optimized application performance and maintainability by leveraging Redux for state management and implementing Redux-Saga for efficient handling of complex asynchronous processes, improving application scalability and robustness.",
            "Conducted comprehensive unit and integration testing using Jest and Enzyme, achieving a 25% reduction in bugs, significantly enhancing overall software reliability and user satisfaction, which aligns with industry best practices for quality assurance.",
            "Collaborated closely with project managers, business analysts, and cross-functional teams to clarify project requirements and deliver tailored software solutions, consistently applying Agile methodologies and JIRA for effective project tracking.",
          ],
        },
        {
          companyName: "Pagelightprime Solutions Prvt Ltd.",
          position: "Software Engineer",
          from: "08/2020",
          to: "04/2021",
          keyAchievements: [
            "Engineered and developed interactive user interfaces (UI) for web applications using HTML, CSS, and JavaScript, significantly improving user experience and accessibility through adherence to industry-standard design principles.",
            "Leveraged modern JavaScript ES6 features, including arrow functions and block-scope variables, to produce cleaner, maintainable code that streamlined debugging processes and increased development efficiency.",
            "Implemented dynamic styling solutions using styled-components and emotion, optimizing load performance and achieving faster load times by significantly reducing CSS file sizes, enhancing the overall user experience.",
            "Engaged in thorough code reviews with the development team, providing constructive feedback that fostered collaboration and promoted a culture of continuous improvement, ensuring strict adherence to coding standards across the team.",
            "Ensured cross-browser compatibility and responsiveness of web applications, leading to a 15% increase in mobile web traffic and enhanced user satisfaction scores through improved accessibility and usability.",
          ],
        },
      ],
      education: [
        {
          degree: "Bachelor Of IT",
          institution: "Saranathan College Of Engineering (Anna University)",
          from: "2016",
          to: "2020",
          city: "",
          region: "",
          description: "",
        },
      ],
      certifications: [],
      communication: "",
      leadership: "",
      references: "",
      awardsandAcknowledgements: [],
      interests: null,
      _id: "6811bdf3bdb537082ce764c7",
      id: "6811bdf3bdb537082ce764c7",
      coverLetter: [
        "Dear Hiring Manager,",
        "I am a forward-thinking Software Engineer with a proven track record working effectively in dynamic environments. Proficient in React Js, MongoDB, NodeJS, and ExpressJS, I have successfully leveraged these technologies to build robust software solutions within IT domains.",
        "With over 4 years of experience in web development using Javascript and React, I am excited about the opportunity to contribute my skills to your Web UI Developer role. I am adept at designing, testing, and maintaining high-quality web UI, collaborating with cross-functional teams, and writing clean, well-documented code to meet project requirements effectively.",
        "I am particularly skilled in troubleshooting software issues, developing unit and integration tests, and engaging in constructive code reviews to ensure the delivery of efficient software solutions. I am enthusiastic about the possibility of bringing my expertise to your team and contributing to the success of your projects.",
        "Thank you for considering my application. I look forward to the opportunity to discuss how my experience aligns with your requirements in more detail.",
        "Best regards,",
        "DIVVIYAC",
      ],
      followUp: [],
      missing_keywords: [
        "Redux",
        "Saga",
        "emotion",
        "styled components",
        "unit testing frameworks",
        "Jest",
        "Enzyme",
        "React Testing Library",
        "Agile development methodologies",
        "JIRA",
        "Git",
        "Cloud (AWS)",
      ],
    },
  ];

  const handleTestGenerate = async () => {
    const postData = {
      app_kit_id: analyzedData?._id,
      userId: userid,
      suggestions: checkedList.map(
        (index) => formattedSuggestions[index]?.type
      ),
    };

    setSubmitDisable(true);
    dispatch(setJobIsLoading(true));

    try {
      // Uncomment this when API call is needed:
      // const res = await getAxios("tailorecv", "post", postData, false);

      dispatch(setJobIsLoading(false));

      if (jobData?.length == 2) {
        dispatch(setRestrictEdit(true));
      }

      dispatch(setShowFullScreenModal(true));

      const parsedData =
        typeof checkdata?.[0] === "string"
          ? JSON.parse(checkdata?.[0])
          : checkdata?.[0];

      const skillsFormat = (data) =>
        Array.isArray(data) && data.every((item) => typeof item === "string");
      let certificationsData = parsedData?.certifications?.length != 0 && {
        id: 1,
        title: "Certifications",
        items: parsedData?.certifications?.map((c) => ({
          name: c.title,
          location: c.institution,
          startDate: c?.fom,
          endDate: c?.to,
          description: c?.description,
        })),
      };
      let finalizedCustomSection;

      if (
        parsedData?.customSections?.length > 0 &&
        parsedData?.certifications?.length > 0
      ) {
        finalizedCustomSection = [
          ...parsedData.customSections,
          certificationsData,
        ];
      } else if (
        (parsedData?.customSections?.length === 0 ||
          !parsedData?.customSections) &&
        certificationsData?.length !== 0
      ) {
        finalizedCustomSection = [certificationsData];
      } else {
        finalizedCustomSection = parsedData?.certifications;
      }
      const modifiedData = {
        ...parsedData,
        skills:
          typeof checkdata?.[0] === "string"
            ? parsedData?.skills?.map((skill1) => ({ skill: skill1 }))
            : skillsFormat(parsedData?.skills)
            ? parsedData?.skills?.map((s) => ({
                name: s,
                proficiency: "1",
              }))
            : checkdata?.[0]?.skills,
        awardsandAcknowledgements: parsedData?.awardsandAcknowledgements?.map(
          (x) => ({ achievements: x })
        ),
        address: parsedData?.location?.address,
        experience: parsedData?.experience?.map((x) => ({
          from: x?.from,
          companyName: x?.companyName,
          to: x?.to,
          position: x?.position,
          keyAchievements: x?.keyAchievements,
        })),
        customSections: finalizedCustomSection,
      };

      dispatch(updateExtractedDetails(modifiedData));
      dispatch(
        setData({
          coverLetter: checkdata?.[0]?.coverLetter,
          templates: checkdata?.[0],
          application_kit_id: checkdata?.[0]?.Application_id,
          followUp: checkdata?.[0]?.followUp,
        })
      );

      message.success("Resume generated successfully!");
    } catch (error) {
      console.error("Error while generating resume:", error);
      setSubmitDisable(false);
      dispatch(setJobIsLoading(false));
      console.log(error, "check api error");
      message.error("Something went wrong while generating the resume.");
    }
  };

  const handlePostHog = (category, label) => {
    if (userProfileInfo?._id) {
      posthog.identify(userProfileInfo._id, {
        email: userProfileInfo.email,
        name: userProfileInfo.name,
      });
    }
    posthog.capture("button_clicked", {
      category: category,
      label: label,
    });
  };
  console.log(analyzedData, "analyzed data before generate function");
  const handleGenerateClick = () => {
    // Open the CV type selection modal
    // setShowCVTypeModal(true);
    handleGenerate("standard"); // Directly generate standard CV for now
  };

  const handleGenerate = (selectedType) => {
    setShowCVTypeModal(false);
    dispatch(setSelectedApplicationKit(null));
    const postData = {
      app_kit_id: analyzedData?._id,
      userId: userid,
      suggestions: checkedList.map(
        (index) => formattedSuggestions[index]?.type
      ),
      tone: analyzedData?.tone || "Neutral",
      tailor_for: analyzedData?.tailored_for || "generic",
    };
    setSubmitDisable(true);
    dispatch(setJobIsLoading(true));
    getAxios("tailorecv", "post", postData, false)
      .then(async (res) => {
        getAxios("sub_user_details", "post", { userId: userid }, false)
          .then((res) => {
            dispatch(setSubscriptionDetails(res?.[0]));
          })
          .catch(console.log);
        dispatch(setJobIsLoading(false));
        if (jobData?.length == 2) {
          dispatch(setRestrictEdit(true));
        }
        handlePostHog(
          "Tailored CV",
          `Completed generating ${jobData?.length + 1} Tailored CVs`
        );

        // Track tailored resume generated
        trackTailoredResumeGenerated({
          userId: userid,
          email: userProfileInfo?.email,
          applicationId:
            res?.application_id ||
            analyzedData?.application_id ||
            Date.now().toString(),
          jobTitle: analyzedData?.job_title || analyzedData?.tailored_for,
          companyName: analyzedData?.company_name || "",
          resumeTemplate: analyzedData?.template || templateName || "default",
        });
        console.log(res, "check response from an api");
        dispatch(setShowFullScreenModal(true));
        let parsedData =
          typeof res?.[0] == "string" ? JSON.parse(res?.[0]) : res?.[0];
        const skillsFormat = (data) => {
          return (
            Array?.isArray(data) &&
            data.every((item) => typeof item === "string")
          );
        };
        console.log(parsedData, "parsed data");
        let certificationsData = parsedData?.certifications?.length > 0 && {
          id: 1,
          title: "Certifications",
          items: parsedData?.certifications?.map((c) => ({
            name: c.title,
            location: c.institution,
            startDate: c?.from,
            endDate: c?.to,
            description: c?.description,
          })),
        };

        let achievementsData = parsedData?.achievements?.length > 0 && {
          id: 2,
          title: "Achievements",
          items: parsedData.achievements.map((a) => ({
            description: a,
            name: "",
            location: "",
            startDate: "",
            endDate: "",
          })),
        };

        let othersData = parsedData?.others?.length > 0 && {
          id: 3,
          title: "Other Activities",
          items: parsedData.others.map((o) => ({
            name: o.title || "",
            description: o.content || "",
            location: "",
            startDate: "",
            endDate: "",
          })),
        };

        let finalizedCustomSection = [];

        const hasCertificationsSection =
          parsedData?.customSections?.some(
            (section) =>
              section?.title?.toLowerCase().trim() === "certifications"
          ) ?? false;

        const hasAchievementsSection =
          parsedData?.customSections?.some(
            (section) => section?.title?.toLowerCase().trim() === "achievements"
          ) ?? false;

        const hasOthersSection =
          parsedData?.customSections?.some(
            (section) =>
              section?.title?.toLowerCase().trim() === "other activities"
          ) ?? false;

        if (parsedData?.customSections?.length > 0) {
          finalizedCustomSection = [...parsedData.customSections];
          if (certificationsData && !hasCertificationsSection) {
            finalizedCustomSection.push(certificationsData);
          }
          if (achievementsData && !hasAchievementsSection) {
            finalizedCustomSection.unshift(achievementsData); // put achievements first
          }
          if (othersData && !hasOthersSection) {
            finalizedCustomSection.push(othersData);
          }
        } else {
          if (achievementsData) finalizedCustomSection.push(achievementsData);
          if (certificationsData)
            finalizedCustomSection.push(certificationsData);
          if (othersData) finalizedCustomSection.push(othersData);
        }
        let modifiedData = {
          ...parsedData,
          skills:
            typeof res?.[0] == "string"
              ? parsedData?.skills?.map((skill1) => ({ skill: skill1 }))
              : skillsFormat(parsedData?.skills)
              ? parsedData?.skills?.map((s) => ({
                  name: s,
                  proficiency: "1",
                }))
              : res?.[0]?.skills,
          awardsandAcknowledgements: parsedData?.awardsandAcknowledgements?.map(
            (x) => ({ achievements: x })
          ),
          address: parsedData?.location?.address,
          experience: parsedData?.experience?.map((x) => ({
            from: x?.from,
            companyName: x?.companyName,
            to: x?.to,
            position: x?.position,
            keyAchievements: x?.keyAchievements || x?.responsibilities,
          })),
          customSections: finalizedCustomSection,
        };
        dispatch(updateExtractedDetails(modifiedData));
        console.log(modifiedData, "modified data 951", finalizedCustomSection);
        dispatch(
          setData({
            coverLetter: res?.[0]?.coverLetter,
            templates: res?.[0],
            application_kit_id: res?.[0]?.Application_id,
            followUp: res?.[0]?.followUp,
          })
        );
        await refreshJob();
        dispatch(
          setSelectedApplicationKit({
            _id: analyzedData?._id,
            company: analyzedData?.company,
          })
        );
        message.success("Resume generated successfully!");
      })
      .catch((e) => {
        setSubmitDisable(false);
        dispatch(setJobIsLoading(false));

        console.log(e, "Error in generate function");
        message.error("Error while saving");
      });
  };
  console.log(analyzedData, "analyzed data in generate function");

  return (
    <>
      <Transition.Root
        show={showAnalyzeScreenModal}
        // show={true}
        as={Fragment}
        unmount={false}
      >
        <Dialog
          as="div"
          className="fixed inset-0 z-50 flex items-center justify-center"
          // initialFocus={templateRef} // Try focusing on an element inside the modal
          onClose={() => {}}
        >
          <Transition.Child
            as="div"
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity" />
          </Transition.Child>
          <Dialog.Panel className="fixed inset-0 w-full min-h-screen flex flex-col bg-gray-100 overflow-y-auto">
            {/* Close button in top right corner */}
            <button
              type="button"
              className="absolute top-4 right-4 z-50 p-2 hover:bg-gray-300 rounded-full transition-colors"
              onClick={handleClose}
              aria-label="Close"
            >
              <XMarkIcon className="w-6 h-6 text-gray-700" />
            </button>

            {/* Main Section: Left (Form) & Right (Preview) */}
            <div className="flex flex-col sm:flex-row flex-1">
              {/* Left Side: Editable Form */}
              <div className="w-full sm:w-[50%] p-6 shadow-sm overflow-y-auto ">
                {/* Header Section */}
                <div className="px-6 py-4 bg-gray-100 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button
                      type="button"
                      className="p-2 hover:bg-gray-300 rounded"
                      onClick={handleClose}
                    >
                      <ArrowUturnLeftIcon className="w-6 h-6 text-gray-700" />
                    </button>
                    <h2 className="text-lg font-semibold">
                      {resumeData?.firstName} {resumeData?.lastName} {" - "}
                      {resumeData?.appliedJobTitle}
                    </h2>
                  </div>
                </div>
                {console.log(resumeData, "resume data 929")}
                <ResumeDisplay resumeData={resumeData} />
              </div>

              {/* Right Side: Resume Preview */}
              <div className="w-full sm:w-[50%]  sticky top-0 h-screen flex flex-col pt-10 pb-20">
                <div className="flex-1 overflow-y-auto ">
                  {/* Title for CV Analysis Report */}
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">
                      CV Analysis Report
                    </h2>
                  </div>
                  {/* ATS Score Section */}
                  <div className="bg-gray-100 p-6 bg-white rounded">
                    <div className="mb-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-semibold text-gray-800">
                          ATS Score
                        </h3>
                        {/* <p className="text-3xl font-bold text-gray-900">
                          {analyzedData?.atsScore || 0}%
                        </p> */}
                      </div>

                      <div className="mt-4">
                        <Progress
                          percent={analyzedData?.atsScore || 0}
                          strokeColor={
                            (analyzedData?.atsScore || 0) >= 75
                              ? "#22c55e"
                              : (analyzedData?.atsScore || 0) >= 50
                              ? "#facc15"
                              : "#ef4444"
                          }
                          showInfo={false}
                          strokeWidth={12}
                          trailColor="#e5e7eb"
                        />
                      </div>
                    </div>

                    {analyzedData?.missingKeywords?.length > 0 && (
                      <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-200">
                        <div className="flex items-center mb-4">
                          <div className="rounded-lg mr-3">
                            <ExclamationTriangleIcon className="h-6 w-6 text-amber-700" />
                          </div>
                          <h3 className="text-lg font-semibold text-gray-800">
                            Missing Keywords
                          </h3>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {analyzedData?.missingKeywords.map(
                            (keyword, index) => (
                              <div
                                key={index}
                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 border border-red-100"
                              >
                                {/* <TagIcon className="h-4 w-4 text-red-500" /> */}
                                <span className="text-sm font-medium text-red-700">
                                  {keyword}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                    {console.log(analyzedData, "analyzed data")}
                    <SuggestionsPanel
                      suggestions={formattedSuggestions}
                      checkedList={checkedList}
                      setCheckedList={setCheckedList}
                    />
                  </div>
                  {/* <TestCheckbox suggestions={formattedSuggestions} /> */}
                </div>
              </div>
            </div>

            {/* Footer */}
            {/* Footer - Fixed at Bottom of Right Section Only */}
            <div className="fixed bottom-0 right-0 w-[47%] p-4 pr-12 ">
              {console.log(checkedList, "checked list")}

              {/* Generate Button */}
              <div className="flex items-center justify-end gap-4">
                <button
                  type="button"
                  onClick={handleGenerateClick}
                  disabled={checkedList?.length === 0}
                  className={`px-6 py-3 text-sm font-semibold rounded-lg flex items-center transition-all duration-200 shadow-lg ${
                    checkedList?.length === 0
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-green-600 text-white hover:bg-green-700 hover:shadow-xl"
                  }`}
                >
                  Generate My Tailored CV
                  <span className="ml-2">↪</span>
                </button>
              </div>
            </div>
          </Dialog.Panel>
        </Dialog>
      </Transition.Root>

      {/* CV Type Selection Modal */}
      <Transition.Root show={showCVTypeModal} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-[9999]"
          onClose={() => setShowCVTypeModal(false)}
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
            <div className="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity" />
          </Transition.Child>

          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative transform overflow-hidden rounded-2xl bg-white px-6 pb-6 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
                  {/* Header */}
                  <div className="flex items-start gap-3 mb-4">
                    <div className="flex-shrink-0">
                      <FileText className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <Dialog.Title className="text-xl font-bold text-gray-900">
                        Select CV Types to Generate
                      </Dialog.Title>
                      <p className="mt-1 text-sm text-gray-600">
                        Choose tailored version based on your target roles
                      </p>
                    </div>
                  </div>

                  {/* Options */}
                  <div className="space-y-3 my-6">
                    {/* Developer for AI/ML roles */}
                    <div
                      onClick={() => handleGenerate("dev")}
                      className="border-2 border-gray-200 rounded-xl p-4 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all group"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-0.5">
                          <div className="w-5 h-5 rounded-full border-2 border-gray-300 group-hover:border-blue-600 transition-colors" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-base font-semibold text-gray-900 group-hover:text-blue-700">
                            Developer applying for AI/ML roles
                          </h3>
                          <p className="mt-1 text-sm text-gray-600">
                            Optimized for software engineers targeting AI,
                            machine learning, and data science positions
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Generic Tailored CV */}
                    <div
                      onClick={() => handleGenerate("standard")}
                      className="border-2 border-gray-200 rounded-xl p-4 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all group"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-0.5">
                          <div className="w-5 h-5 rounded-full border-2 border-gray-300 group-hover:border-blue-600 transition-colors" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-base font-semibold text-gray-900 group-hover:text-blue-700">
                            Generic tailored CV
                          </h3>
                          <p className="mt-1 text-sm text-gray-600">
                            General-purpose CV optimized for broad appeal across
                            industries
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Cancel Button */}
                  <div className="mt-5 flex justify-end">
                    <button
                      type="button"
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      onClick={() => setShowCVTypeModal(false)}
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
    </>
  );
}

export default CVAnalyzeModal;
