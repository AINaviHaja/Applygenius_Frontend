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
} from "@heroicons/react/24/outline";
import {
  setShowAnalyzeScreenModal,
  setShowFullScreenModal,
  updateExtractedDetails,
} from "../store/slices/resumeSlice";
import PhoneNumberInput from "./PhoneNumberInput";
import { getAxios } from "../../api/axiosInstance";
import { ArrowUpCircleIcon, SparklesIcon } from "lucide-react";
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
} from "../store/slices/applicationKitSlice";
import Cookies from "js-cookie";
import AtsScorePanel from "./KitDetails/AtsScorePanel";
import SuggestionsPanel from "./KitDetails/SuggestionPanel";
import TestCheckbox from "./KitDetails/TestCheckbox";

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
            city:
              analyzedData?.Cv_data?.location?.city ||
              typeof location === "string"
                ? location.split(",")?.[0]
                : "" || "",
            country:
              analyzedData?.Cv_data?.location?.country ||
              typeof location === "string"
                ? location.split(",")?.[1]
                : "" || "",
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

  console.log(expandedSkill, "expanded skill");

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
    dispatch(setShowAnalyzeScreenModal(false));
    onClose();
  };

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

  const handleGenerate = () => {
    const postData = {
      app_kit_id: analyzedData?._id,
      userId: userid,
      suggestions: checkedList.map(
        (index) => formattedSuggestions[index]?.type
      ),
    };
    setSubmitDisable(true);
    dispatch(setJobIsLoading(true));
    getAxios("tailorecv", "post", postData, false)
      .then((res) => {
        getAxios("sub_user_details", "post", { userId: userid }, false)
          .then((res) => {
            dispatch(setSubscriptionDetails(res?.[0]));
          })
          .catch(console.log);
        dispatch(setJobIsLoading(false));
        if (jobData?.length == 2) {
          dispatch(setRestrictEdit(true));
        }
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
            keyAchievements: x?.keyAchievements,
          })),
        };
        dispatch(updateExtractedDetails(modifiedData));
        dispatch(
          setData({
            coverLetter: res?.[0]?.coverLetter,
            templates: res?.[0],
            application_kit_id: res?.[0]?.Application_id,
            followUp: res?.[0]?.followUp,
          })
        );
        refreshJob();
        message.success("Resume generated successfully!");
      })
      .catch((e) => {
        setSubmitDisable(false);
        dispatch(setJobIsLoading(false));

        // console.log(e);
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

                <div className="bg-white px-6 py-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Personal Details
                  </h3>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="block text-sm text-gray-500 mb-1">
                        Wanted Job Title
                      </label>
                      <input
                        type="text"
                        value={resumeData?.appliedJobTitle || ""}
                        // onChange={(e) =>
                        //   handleChange("appliedJobTitle", e.target.value)
                        // }
                        className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-500 mb-1">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={resumeData?.firstName || ""}
                        // onChange={(e) =>
                        //   handleChange("firstName", e.target.value)
                        // }
                        autoFocus
                        className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="block text-sm text-gray-500 mb-1">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={resumeData?.lastName || ""}
                        // onChange={(e) =>
                        //   handleChange("lastName", e.target.value)
                        // }
                        className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-500 mb-1">
                        Email
                      </label>
                      <input
                        type="text"
                        value={resumeData?.email || ""}
                        // onChange={(e) => handleChange("email", e.target.value)}
                        className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                      />
                    </div>
                  </div>
                  {/* {console.log(
                    resumeData?.phoneNumber,
                    "resume data phone number"
                  )} */}
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <PhoneNumberInput
                        value={resumeData?.phoneNumber || ""}
                        // onChange={(val) => handleChange("phoneNumber", val)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-500 mb-1">
                        Your linkedin profile (optional, but recommended)
                      </label>
                      <input
                        type="text"
                        value={resumeData?.linkedinProfile || ""}
                        // onChange={(e) =>
                        //   handleChange("linkedinProfile", e.target.value)
                        // }
                        className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-2">
                    {
                      <div>
                        <label className="block text-sm text-gray-500 mb-1">
                          Address
                        </label>
                        <input
                          type="text"
                          value={resumeData?.location?.address || ""}
                          // onChange={(e) =>
                          //   handleLocationChange("address", e.target.value)
                          // }
                          className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                        />
                      </div>
                    }

                    <div>
                      <label className="block text-sm text-gray-500 mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        value={resumeData?.location?.city || ""}
                        // onChange={(e) =>
                        //   handleLocationChange("city", e.target.value)
                        // }
                        className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                      />
                    </div>
                  </div>
                  {/* {console.log(
                    resumeData?.location,
                    "resumeData?.location?.country"
                  )} */}
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <label className="block text-sm text-gray-500 mb-1">
                        Country
                      </label>
                      <input
                        type="text"
                        value={resumeData?.location?.country || ""}
                        // onChange={(e) =>
                        //   handleLocationChange("country", e.target.value)
                        // }
                        className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-500 mb-1">
                        Postcode
                      </label>
                      <input
                        type="text"
                        value={resumeData?.location?.postcode || ""}
                        // onChange={(e) =>
                        //   handleLocationChange("postcode", e.target.value)
                        // }
                        className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                      />
                    </div>
                  </div>
                  {/* Divider */}
                  <hr className="my-8 border-gray-300" />
                  {/* Professional Summary */}
                  <div className="mt-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Professional Summary
                      </h3>
                      {/* <button
                        className="flex items-center gap-2 px-2 py-1 mt-2  rounded-2xl text-black font-normal transition-all duration-300 hover:bg-gray-200 text-aibuttons "
                        onClick={generateAISummary} // 🔥 Call API on click
                        disabled={loadingSummary} // Disable button while loading
                      >
                        {loadingSummary ? (
                          <span className="text-sm">Generating...</span> // ✅ Show loading text
                        ) : (
                          <>
                            <SparklesIcon className="w-4 h-4" />
                            AI Generate
                          </>
                        )}
                      </button> */}
                    </div>
                    <textarea
                      value={resumeData.summary || ""}
                      // onChange={(e) => handleChange("summary", e.target.value)}
                      className="mt-2 w-full p-3 border rounded-md h-24 focus:ring-primarybtn focus:border-primarybtn"
                    />
                  </div>
                  {/* Divider */}
                  <hr className="my-8 border-gray-300" />
                  {/* Employment History */}
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                      Employment History
                      {/* <button
                        type="button"
                        onClick={handleAddEmployment}
                        className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                      >
                        <PlusIcon className="h-4 w-4 mr-1" />
                        Add Job
                      </button> */}
                    </h3>
                    {resumeData?.experience?.map((job, index) => (
                      <div
                        key={`employment-${index}`}
                        className="mt-4 p-4 bg-white shadow-lg border rounded-lg relative"
                      >
                        {/* <button
                          type="button"
                          onClick={() => handleDeleteEmployment(index)}
                          className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                        >
                          <TrashIcon className="w-5 h-5" />
                        </button> */}
                        <h4 className="text-primarybtn font-semibold text-lg">
                          {job.position || "New Position"}
                        </h4>
                        <div className="grid grid-cols-2 gap-4 mt-2">
                          <div>
                            <label className="block text-sm text-gray-500 mb-1">
                              Job Title
                            </label>
                            <input
                              type="text"
                              value={job.position || ""}
                              // onChange={(e) =>
                              //   handleArrayChange(
                              //     "experience",
                              //     index,
                              //     "position",
                              //     e.target.value
                              //   )
                              // }
                              className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-500 mb-1">
                              Employer
                            </label>
                            <input
                              type="text"
                              value={job.companyName || ""}
                              // onChange={(e) =>
                              //   handleArrayChange(
                              //     "experience",
                              //     index,
                              //     "companyName",
                              //     e.target.value
                              //   )
                              // }
                              className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                            />
                          </div>
                        </div>
                        {/* Start Date and End Date with Date Pickers */}
                        <div className="grid grid-cols-2 gap-4 mt-2">
                          <div>
                            <label className="block text-sm text-gray-500 mb-1">
                              Start Date
                            </label>
                            {job.from && (
                              <DatePicker
                                selected={
                                  job.from
                                    ? (() => {
                                        // Ensure "MM/YYYY" format is correctly parsed
                                        const [month, year] =
                                          job.from.split("/");
                                        const parsedDate = new Date(
                                          `${year}-${month}-01`
                                        ); // Convert MM/YYYY to a proper Date object
                                        return isNaN(parsedDate.getTime())
                                          ? null
                                          : parsedDate;
                                      })()
                                    : null
                                }
                                // onChange={(date) =>
                                //   handleArrayChange(
                                //     "experience",
                                //     index,
                                //     "from",
                                //     date
                                //       ? `${String(date.getMonth() + 1).padStart(
                                //           2,
                                //           "0"
                                //         )}/${date.getFullYear()}`
                                //       : "" // ✅ Store as MM/YYYY
                                //   )
                                // }
                                dateFormat="MM/yyyy" // ✅ Display Month/Year only
                                showMonthYearPicker // ✅ Month & Year Picker Only
                                className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                              />
                            )}
                          </div>
                          <div>
                            <label className="block text-sm text-gray-500 mb-1">
                              End Date
                            </label>
                            <div className="flex items-center">
                              {job?.to && (
                                <>
                                  <DatePicker
                                    selected={
                                      job?.to &&
                                      !["Present", "Till date"].includes(job.to)
                                        ? (() => {
                                            // Ensure proper MM/YYYY parsing
                                            const [month, year] =
                                              job.to.split("/");
                                            const parsedDate = new Date(
                                              `${year}-${month}-01`
                                            ); // Convert MM/YYYY to a valid Date object
                                            return isNaN(parsedDate.getTime())
                                              ? null
                                              : parsedDate;
                                          })()
                                        : null
                                    }
                                    // onChange={(date) =>
                                    //   handleArrayChange(
                                    //     "experience",
                                    //     index,
                                    //     "to",
                                    //     date
                                    //       ? `${String(
                                    //           date.getMonth() + 1
                                    //         ).padStart(
                                    //           2,
                                    //           "0"
                                    //         )}/${date.getFullYear()}`
                                    //       : "" // ✅ Store as MM/YYYY
                                    //   )
                                    // }
                                    dateFormat="MM/yyyy" // ✅ Display Month/Year only
                                    showMonthYearPicker // ✅ Month & Year Picker Only
                                    className={`w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn ${
                                      job.to === "Present" ||
                                      job.to === "Till date"
                                        ? "opacity-50 cursor-not-allowed"
                                        : ""
                                    }`}
                                    disabled={
                                      job.to === "Present" ||
                                      job.to === "Till date"
                                    } // ✅ Disable for "Present" & "Till date"
                                  />
                                  <button
                                    type="button"
                                    className={`ml-2 px-3 py-1 text-sm rounded-md ${
                                      job.to === "Present"
                                        ? "bg-gray-400 text-white"
                                        : "bg-blue-600 text-white hover:bg-blue-700"
                                    }`}
                                    // onClick={() =>
                                    //   handleArrayChange(
                                    //     "experience",
                                    //     index,
                                    //     "to",
                                    //     job.to === "Present" ? "" : "Present"
                                    //   )
                                    // }
                                  >
                                    {job.to === "Present" ? "Undo" : "Present"}
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        {job?.keyAchievement && (
                          <>
                            <div className="flex items-center justify-between">
                              <label className="block text-sm text-gray-500 mt-3 mb-1">
                                Description
                              </label>
                            </div>

                            <textarea
                              value={(job?.keyAchievements || []).join("\n")} // Display achievements as text
                              // onChange={(e) => {
                              //   setResumeData((prev) => {
                              //     // ✅ Convert textarea input into an array (split by new lines)
                              //     const updatedExperience = prev.experience.map(
                              //       (exp, expIndex) =>
                              //         expIndex === index
                              //           ? {
                              //               ...exp,
                              //               keyAchievements:
                              //                 e.target.value.split("\n"), // Convert text to array
                              //             }
                              //           : exp
                              //     );

                              //     return {
                              //       ...prev,
                              //       experience: updatedExperience,
                              //     };
                              //   });
                              // }}
                              placeholder="Enter achievements, each on a new line"
                              className="mt-2 w-full p-3 border rounded-md h-32 focus:ring-primarybtn focus:border-primarybtn"
                            />
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                  {/* Divider */}
                  <hr className="my-8 border-gray-300" />

                  <div className="mt-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                      Education History
                      {/* <button
                        type="button"
                        onClick={handleAddEducation}
                        className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                      >
                        <PlusIcon className="h-4 w-4 mr-1" />
                        Add Education
                      </button> */}
                    </h3>
                    {resumeData?.education?.map((education, index) => (
                      <div
                        key={`education-${index}`}
                        className="mt-4 p-4 bg-white shadow-lg border rounded-lg relative"
                      >
                        {/* <button
                          type="button"
                          onClick={() => handleDeleteEducation(index)}
                          className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                        >
                          <TrashIcon className="w-5 h-5" />
                        </button> */}
                        <h4 className="text-primarybtn font-semibold text-lg">
                          {education.degree || "New Education"}
                        </h4>
                        <div className="grid grid-cols-2 gap-4 mt-2">
                          <div>
                            <label className="block text-sm text-gray-500 mb-1">
                              Degree
                            </label>
                            <input
                              type="text"
                              value={education.degree || ""}
                              // onChange={(e) =>
                              //   handleArrayChange(
                              //     "education",
                              //     index,
                              //     "degree",
                              //     e.target.value
                              //   )
                              // }
                              className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-500 mb-1">
                              Institution
                            </label>
                            <input
                              type="text"
                              value={education.institution || ""}
                              // onChange={(e) =>
                              //   handleArrayChange(
                              //     "education",
                              //     index,
                              //     "institution",
                              //     e.target.value
                              //   )
                              // }
                              className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-2">
                          <div>
                            <label className="block text-sm text-gray-500 mb-1">
                              Start Date
                            </label>
                            {/* {console.log(
                              education?.from,
                              "01/" + education.from,
                              new Date(
                                isNaN(new Date(education.from).getTime())
                                  ? "01/" + education.from
                                  : education.from
                              ),
                              null,
                              "education from"
                            )} */}
                            <DatePicker
                              selected={
                                education?.from
                                  ? (() => {
                                      const [month, year] =
                                        education.from.split("/"); // Extract MM & YYYY
                                      const parsedDate = new Date(
                                        `${year}-${month}-01`
                                      ); // Create a proper Date object
                                      return isNaN(parsedDate.getTime())
                                        ? null
                                        : parsedDate;
                                    })()
                                  : null
                              }
                              // onChange={(date) =>
                              //   handleArrayChange(
                              //     "education",
                              //     index,
                              //     "from",
                              //     date
                              //       ? `${String(date.getMonth() + 1).padStart(
                              //           2,
                              //           "0"
                              //         )}/${date.getFullYear()}`
                              //       : "" // ✅ Store as MM/YYYY
                              //   )
                              // }
                              dateFormat="MM/yyyy" // ✅ Show only Month/Year
                              showMonthYearPicker // ✅ Month & Year Picker Only
                              className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                            />

                            {/* <input
                            type="text"
                            placeholder="MM/YYYY"
                            value={education.from || ""}
                            onChange={(e) =>
                              handleArrayChange(
                                "education",
                                index,
                                "from",
                                e.target.value
                              )
                            }
                            className="w-full px-3 py-2 border rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                          /> */}
                          </div>
                          <div>
                            <label className="block text-sm text-gray-500 mb-1">
                              End Date
                            </label>
                            <div className="flex items-center">
                              <DatePicker
                                selected={
                                  education?.to &&
                                  !["Present", "Till date"].includes(
                                    education.to
                                  )
                                    ? (() => {
                                        const [month, year] =
                                          education.to.split("/"); // Extract MM & YYYY
                                        const parsedDate = new Date(
                                          `${year}-${month}-01`
                                        ); // Create a valid Date object
                                        return isNaN(parsedDate.getTime())
                                          ? null
                                          : parsedDate;
                                      })()
                                    : null
                                }
                                // onChange={(date) =>
                                //   handleArrayChange(
                                //     "education",
                                //     index,
                                //     "to",
                                //     date
                                //       ? `${String(date.getMonth() + 1).padStart(
                                //           2,
                                //           "0"
                                //         )}/${date.getFullYear()}`
                                //       : "" // ✅ Store as MM/YYYY
                                //   )
                                // }
                                dateFormat="MM/yyyy" // ✅ Display Month/Year Only
                                showMonthYearPicker // ✅ Month & Year Picker Only
                                className={`w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn ${
                                  education.to === "Present" ||
                                  education?.to === "Till date"
                                    ? "opacity-50 cursor-not-allowed"
                                    : ""
                                }`}
                                disabled={
                                  education.to === "Present" ||
                                  education?.to === "Till date"
                                } // ✅ Disable for "Present" & "Till date"
                              />

                              <button
                                type="button"
                                className={`ml-2 px-3 py-1 text-sm rounded-md ${
                                  education.to === "Present" ||
                                  education?.to === "Till date"
                                    ? "bg-gray-400 text-white"
                                    : "bg-blue-600 text-white hover:bg-blue-700"
                                }`}
                                // onClick={() =>
                                //   handleArrayChange(
                                //     "education",
                                //     index,
                                //     "to",
                                //     education.to === "Present" ? "" : "Present"
                                //   )
                                // }
                              >
                                {education.to === "Present"
                                  ? "Undo"
                                  : "Present"}
                              </button>
                            </div>
                          </div>
                        </div>
                        {education.description && (
                          <>
                            <label className="block text-sm text-gray-500 mt-3 mb-1">
                              Description
                            </label>
                            <textarea
                              value={education.description || ""}
                              // onChange={(e) =>
                              //   handleArrayChange(
                              //     "education",
                              //     index,
                              //     "description",
                              //     e.target.value
                              //   )
                              // }
                              className="mt-2 w-full p-3 border rounded-md h-24 focus:ring-primarybtn focus:border-primarybtn"
                            />
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                  {/* Divider */}
                  {resumeData?.projects?.length > 0 && (
                    <>
                      <hr className="my-8 border-gray-300" />
                      <div className="mt-6">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                          Projects
                          <button
                            type="button"
                            // onClick={() => {
                            //   setResumeData((prev) => ({
                            //     ...prev,
                            //     projects: [
                            //       ...(prev.projects || []),
                            //       {
                            //         title: "",
                            //         description: "",
                            //         technologies: [],
                            //       },
                            //     ],
                            //   }));
                            // }}
                            className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                          >
                            <PlusIcon className="h-4 w-4 mr-1" />
                            Add Project
                          </button>
                        </h3>
                        {console.log(resumeData, "check projects")}
                        {resumeData?.projects?.map((project, index) => (
                          <div
                            key={`project-${index}`}
                            className="mt-4 p-4 bg-white shadow-lg border rounded-lg relative"
                          >
                            <h4 className="text-indigo-600 font-semibold text-lg">
                              {project.title || "New Project"}
                            </h4>
                            <div className="grid grid-cols-1 gap-4 mt-2">
                              <div>
                                <label className="block text-sm text-gray-500 mb-1">
                                  Title
                                </label>
                                <input
                                  type="text"
                                  value={project.title || ""}
                                  // onChange={(e) =>
                                  //   handleArrayChange(
                                  //     "projects",
                                  //     index,
                                  //     "title",
                                  //     e.target.value
                                  //   )
                                  // }
                                  className="w-full px-3 py-2 border rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                />
                              </div>
                            </div>

                            <label className="block text-sm text-gray-500 mt-3 mb-1">
                              Description
                            </label>
                            <textarea
                              value={project.description || ""}
                              // onChange={(e) =>
                              //   handleArrayChange(
                              //     "projects",
                              //     index,
                              //     "description",
                              //     e.target.value
                              //   )
                              // }
                              className="mt-2 w-full p-3 border rounded-md h-24 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {/* Divider */}
                  {resumeData?.skills?.length > 0 && (
                    <>
                      <hr className="my-8 border-gray-300" />
                      {/* Skills Section */}
                      <div className="mt-6">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                          Skills
                          {/* <button
                        type="button"
                        onClick={handleAddSkill}
                        className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                      >
                        <PlusIcon className="h-4 w-4 mr-1" />
                        Add Skill
                      </button> */}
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
                              // onClick={() => toggleSkillAccordion(index)}
                            >
                              {console.log(skill, "skill name")}
                              <h4 className="text-lg font-semibold text-gray-900">
                                {skill?.name != undefined
                                  ? skill?.name
                                  : skill || "New Skill"}
                              </h4>
                              {/* <div className="flex items-center space-x-3">
                            {expandedSkill === index ? (
                              <ChevronUpIcon className="w-5 h-5 text-gray-500" />
                            ) : (
                              <ChevronDownIcon className="w-5 h-5 text-gray-500" />
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteSkill(index);
                              }}
                              className="text-red-500 hover:text-red-700"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          </div> */}
                            </div>

                            {/* {expandedSkill === index && (
                          <div className="p-4 border-t">
                            <div className="mb-3">
                              <label className="block text-sm text-gray-500 mb-1">
                                Skill Name
                              </label>
                              <input
                                type="text"
                                value={skill.name || skill || ""}
                                onChange={(e) =>
                                  handleSkillsChange(
                                    index,
                                    "name",
                                    e.target.value
                                  )
                                }
                                className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                              />
                            </div>

                            <div>
                              <label className="block text-sm text-gray-500 mb-1">
                                Proficiency Level
                              </label>
                              <div className="relative mt-1">
                                <input
                                  type="range"
                                  min="1"
                                  max="5"
                                  value={skill?.proficiency || 1}
                                  onChange={(e) =>
                                    handleSkillsChange(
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
                        )} */}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {resumeData?.certifications?.length > 0 && (
                    <>
                      <hr className="my-8 border-gray-300" />

                      <div className="mt-6">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                          Certifications
                          {/* <button
                          type="button"
                          onClick={handleAddEducation}
                          className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                        >
                          <PlusIcon className="h-4 w-4 mr-1" />
                          Add Education
                        </button> */}
                        </h3>
                        {console.log(
                          resumeData?.certifications,
                          "resumeData?.certifications"
                        )}
                        {resumeData?.certifications?.map(
                          (certificate, index) => (
                            <div
                              key={`education-${index}`}
                              className="mt-4 p-4 bg-white shadow-lg border rounded-lg relative"
                            >
                              {/* <button
                            type="button"
                            onClick={() => handleDeleteEducation(index)}
                            className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                          >
                            <TrashIcon className="w-5 h-5" />
                          </button> */}
                              <h4 className="text-primarybtn font-semibold text-lg">
                                {certificate.title || "New Education"}
                              </h4>
                              <div className="grid grid-cols-2 gap-4 mt-2">
                                <div>
                                  <label className="block text-sm text-gray-500 mb-1">
                                    Title
                                  </label>
                                  <input
                                    type="text"
                                    value={certificate?.title || ""}
                                    // onChange={(e) =>
                                    //   handleArrayChange(
                                    //     "education",
                                    //     index,
                                    //     "degree",
                                    //     e.target.value
                                    //   )
                                    // }
                                    className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm text-gray-500 mb-1">
                                    Institution
                                  </label>
                                  <input
                                    type="text"
                                    value={certificate?.institution || ""}
                                    // onChange={(e) =>
                                    //   handleArrayChange(
                                    //     "education",
                                    //     index,
                                    //     "institution",
                                    //     e.target.value
                                    //   )
                                    // }
                                    className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4 mt-2">
                                <div>
                                  <label className="block text-sm text-gray-500 mb-1">
                                    Start Date
                                  </label>
                                  {/* {console.log(
                                education?.from,
                                "01/" + education.from,
                                new Date(
                                  isNaN(new Date(education.from).getTime())
                                    ? "01/" + education.from
                                    : education.from
                                ),
                                null,
                                "education from"
                              )} */}
                                  <DatePicker
                                    selected={
                                      certificate?.from
                                        ? (() => {
                                            const [month, year] =
                                              certificate?.from?.split("/"); // Extract MM & YYYY
                                            const parsedDate = new Date(
                                              `${year}-${month}-01`
                                            ); // Create a proper Date object
                                            return isNaN(parsedDate.getTime())
                                              ? null
                                              : parsedDate;
                                          })()
                                        : null
                                    }
                                    // onChange={(date) =>
                                    //   handleArrayChange(
                                    //     "education",
                                    //     index,
                                    //     "from",
                                    //     date
                                    //       ? `${String(date.getMonth() + 1).padStart(
                                    //           2,
                                    //           "0"
                                    //         )}/${date.getFullYear()}`
                                    //       : "" // ✅ Store as MM/YYYY
                                    //   )
                                    // }
                                    dateFormat="MM/yyyy" // ✅ Show only Month/Year
                                    showMonthYearPicker // ✅ Month & Year Picker Only
                                    className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                                  />

                                  {/* <input
                              type="text"
                              placeholder="MM/YYYY"
                              value={education.from || ""}
                              onChange={(e) =>
                                handleArrayChange(
                                  "education",
                                  index,
                                  "from",
                                  e.target.value
                                )
                              }
                              className="w-full px-3 py-2 border rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                            /> */}
                                </div>
                                <div>
                                  <label className="block text-sm text-gray-500 mb-1">
                                    End Date
                                  </label>
                                  <div className="flex items-center">
                                    <DatePicker
                                      selected={
                                        certificate?.to &&
                                        !["Present", "Till date"].includes(
                                          certificate.to
                                        )
                                          ? (() => {
                                              const [month, year] =
                                                certificate.to.split("/"); // Extract MM & YYYY
                                              const parsedDate = new Date(
                                                `${year}-${month}-01`
                                              ); // Create a valid Date object
                                              return isNaN(parsedDate.getTime())
                                                ? null
                                                : parsedDate;
                                            })()
                                          : null
                                      }
                                      // onChange={(date) =>
                                      //   handleArrayChange(
                                      //     "education",
                                      //     index,
                                      //     "to",
                                      //     date
                                      //       ? `${String(date.getMonth() + 1).padStart(
                                      //           2,
                                      //           "0"
                                      //         )}/${date.getFullYear()}`
                                      //       : "" // ✅ Store as MM/YYYY
                                      //   )
                                      // }
                                      dateFormat="MM/yyyy" // ✅ Display Month/Year Only
                                      showMonthYearPicker // ✅ Month & Year Picker Only
                                      className={`w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn ${
                                        certificate.to === "Present" ||
                                        certificate?.to === "Till date"
                                          ? "opacity-50 cursor-not-allowed"
                                          : ""
                                      }`}
                                      disabled={
                                        certificate.to === "Present" ||
                                        certificate?.to === "Till date"
                                      } // ✅ Disable for "Present" & "Till date"
                                    />

                                    <button
                                      type="button"
                                      className={`ml-2 px-3 py-1 text-sm rounded-md ${
                                        certificate.to === "Present" ||
                                        certificate?.to === "Till date"
                                          ? "bg-gray-400 text-white"
                                          : "bg-blue-600 text-white hover:bg-blue-700"
                                      }`}
                                      // onClick={() =>
                                      //   handleArrayChange(
                                      //     "education",
                                      //     index,
                                      //     "to",
                                      //     education.to === "Present" ? "" : "Present"
                                      //   )
                                      // }
                                    >
                                      {certificate.to === "Present"
                                        ? "Undo"
                                        : "Present"}
                                    </button>
                                  </div>
                                </div>
                              </div>
                              {certificate.description && (
                                <>
                                  <label className="block text-sm text-gray-500 mt-3 mb-1">
                                    Description
                                  </label>
                                  <textarea
                                    value={certificate.description || ""}
                                    // onChange={(e) =>
                                    //   handleArrayChange(
                                    //     "education",
                                    //     index,
                                    //     "description",
                                    //     e.target.value
                                    //   )
                                    // }
                                    className="mt-2 w-full p-3 border rounded-md h-24 focus:ring-primarybtn focus:border-primarybtn"
                                  />
                                </>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    </>
                  )}

                  {/* Custom Sections */}
                  {/* <div className="mt-6 mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                      Custom Sections
                      <button
                        type="button"
                        onClick={handleAddCustomSection}
                        className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                      >
                        <PlusIcon className="h-4 w-4 mr-1" />
                        Add Custom Section
                      </button>
                    </h3>

                    {resumeData.customSections &&
                      resumeData.customSections.map((section) => (
                        <div
                          key={`custom-section-${section.id}`}
                          className="mt-4 p-4 bg-white shadow-lg border rounded-lg relative"
                        >
                          <div className="flex items-center justify-between">
                            <input
                              type="text"
                              value={section.title || ""}
                              onChange={(e) =>
                                handleEditSectionTitle(
                                  section.id,
                                  e.target.value
                                )
                              }
                              className="w-full px-3 py-2 border rounded-md text-lg font-semibold focus:ring-primarybtn focus:border-primarybtn"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteCustomSection(section.id)
                              }
                              className="text-red-500 hover:text-red-700 ml-3"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          </div>

                          {section.items &&
                            section.items.map((item, itemIndex) => (
                              <div
                                key={`custom-item-${section.id}-${itemIndex}`}
                                className="mt-4 p-4 bg-white border rounded-md"
                              >
                                <div className="flex items-center justify-between">
                                  <h4 className="text-primarybtn font-semibold text-lg">
                                    {item.name || "New Item"}
                                  </h4>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDeleteCustomItem(
                                        section.id,
                                        itemIndex
                                      )
                                    }
                                    className="text-red-500 hover:text-red-700"
                                  >
                                    <TrashIcon className="w-5 h-5" />
                                  </button>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mt-2">
                                  <div>
                                    <label className="block text-sm text-gray-500 mb-1">
                                      Name
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="Name"
                                      value={item.name || ""}
                                      onChange={(e) =>
                                        handleItemChange(
                                          section.id,
                                          itemIndex,
                                          "name",
                                          e.target.value
                                        )
                                      }
                                      className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm text-gray-500 mb-1">
                                      Location
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="Location"
                                      value={item.location || ""}
                                      onChange={(e) =>
                                        handleItemChange(
                                          section.id,
                                          itemIndex,
                                          "location",
                                          e.target.value
                                        )
                                      }
                                      className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm text-gray-500 mb-1">
                                      Start Date
                                    </label>
                                    <DatePicker
                                      selected={
                                        item?.startDate
                                          ? (() => {
                                              const [month, year] =
                                                item.startDate.split("/"); 
                                              const parsedDate = new Date(
                                                `${year}-${month}-01`
                                              ); 
                                              return isNaN(parsedDate.getTime())
                                                ? null
                                                : parsedDate;
                                            })()
                                          : null
                                      }
                                      onChange={(date) =>
                                        handleItemChange(
                                          section.id,
                                          itemIndex,
                                          "startDate",
                                          date
                                            ? `${String(
                                                date.getMonth() + 1
                                              ).padStart(
                                                2,
                                                "0"
                                              )}/${date.getFullYear()}`
                                            : "" 
                                        )
                                      }
                                      dateFormat="MM/yyyy" 
                                      showMonthYearPicker 
                                      className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm text-gray-500 mb-1">
                                      End Date
                                    </label>
                                    <div className="flex items-center">
                                      <DatePicker
                                        selected={
                                          item?.endDate &&
                                          !["Present", "Till date"].includes(
                                            item.endDate
                                          )
                                            ? (() => {
                                                const [month, year] =
                                                  item.endDate.split("/"); 
                                                const parsedDate = new Date(
                                                  `${year}-${month}-01`
                                                ); 
                                                return isNaN(
                                                  parsedDate.getTime()
                                                )
                                                  ? null
                                                  : parsedDate;
                                              })()
                                            : null
                                        }
                                        onChange={(date) =>
                                          handleItemChange(
                                            section.id,
                                            itemIndex,
                                            "endDate",
                                            date
                                              ? `${String(
                                                  date.getMonth() + 1
                                                ).padStart(
                                                  2,
                                                  "0"
                                                )}/${date.getFullYear()}`
                                              : "" 
                                          )
                                        }
                                        dateFormat="MM/yyyy"
                                        showMonthYearPicker 
                                        className={`w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn ${
                                          item?.endDate === "Present" ||
                                          item?.endDate === "Till date"
                                            ? "opacity-50 cursor-not-allowed"
                                            : ""
                                        }`}
                                        disabled={
                                          item?.endDate === "Present" ||
                                          item?.endDate === "Till date"
                                        } 
                                      />

                                      <button
                                        type="button"
                                        className={`ml-2 px-3 py-1 text-sm rounded-md ${
                                          item?.endDate === "Present" ||
                                          item?.endDate === "Till date"
                                            ? "bg-gray-400 text-white"
                                            : "bg-blue-600 text-white hover:bg-blue-700"
                                        }`}
                                        onClick={
                                          () =>
                                            handleItemChange(
                                              section.id,
                                              itemIndex,
                                              "endDate",
                                              item?.endDate === "Present"
                                                ? ""
                                                : "Present"
                                            )
                                          
                                        }
                                      >
                                        {item?.endDate === "Present"
                                          ? "Undo"
                                          : "Present"}
                                      </button>
                                    </div>
                                  </div>
                                  
                                </div>
                                <label className="block text-sm text-gray-500 mt-3 mb-1">
                                  Description
                                </label>
                                <textarea
                                  value={item.description || ""}
                                  onChange={(e) =>
                                    handleItemChange(
                                      section.id,
                                      itemIndex,
                                      "description",
                                      e.target.value
                                    )
                                  }
                                  className="mt-2 w-full p-3 border rounded-md h-24 focus:ring-primarybtn focus:border-primarybtn"
                                />
                              </div>
                            ))}
<button
                            type="button"
                            onClick={() => handleAddCustomItem(section.id)}
                            className="mt-3 px-3 py-1 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
                          >
                            <PlusIcon className="h-4 w-4 inline mr-1" />
                            Add Item
                          </button>
                        </div>
                      ))}
                  </div> */}
                </div>
              </div>

              {/* Right Side: Resume Preview */}
              <div className="w-full sm:w-[50%] bg-gray-100 sticky top-0 h-screen flex flex-col pt-10 pb-20">
                <div className="flex-1 overflow-y-auto p-6 bg-white">
                  {/* Title for CV Analysis Report */}
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">
                      CV Analysis Report
                    </h2>
                  </div>
                  {/* ATS Score Section */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-semibold text-gray-800">
                        ATS Score
                      </h3>
                      <p className="text-3xl font-bold text-gray-900">
                        {analyzedData?.atsScore || 0}%
                      </p>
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

                  {/* Missed Keywords Section */}
                  {analyzedData?.missingKeywords?.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-3 mt-3">
                        Missed Keywords
                      </h3>

                      <div className="flex flex-wrap gap-2 text-sm">
                        {analyzedData?.missingKeywords.map((keyword, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-red-100 text-red-700 font-medium"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {console.log(analyzedData, "analyzed data")}
                  <SuggestionsPanel
                    suggestions={formattedSuggestions}
                    checkedList={checkedList}
                    setCheckedList={setCheckedList}
                  />
                  {/* <TestCheckbox suggestions={formattedSuggestions} /> */}
                </div>
              </div>
            </div>

            {/* Footer */}
            {/* Footer - Fixed at Bottom of Right Section Only */}
            <div className="fixed bottom-0 right-0 w-[47%] p-4 flex justify-end pr-12 ">
              {console.log(checkedList, "checked list")}
              <button
                type="button"
                onClick={handleGenerate}
                disabled={checkedList?.length === 0}
                className={`px-6 py-2 text-sm font-medium rounded-md flex items-center
    ${
      checkedList?.length === 0
        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
        : "bg-green-600 text-white hover:bg-green-700"
    }
  `}
              >
                Generate My Tailored CV
                <span className="ml-2">↪</span>
              </button>
            </div>
          </Dialog.Panel>
        </Dialog>
      </Transition.Root>
    </>
  );
}

export default CVAnalyzeModal;
