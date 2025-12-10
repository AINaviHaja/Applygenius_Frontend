import { Fragment, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, Transition } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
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
  PencilIcon,
} from "@heroicons/react/24/outline";
import { setShowFullScreenModal } from "../store/slices/resumeSlice";
import PhoneNumberInput from "./PhoneNumberInput";
import { getAxios } from "../../api/axiosInstance";
import {
  ArrowUpCircleIcon,
  SparklesIcon,
  User,
  FileText,
  Briefcase,
  GraduationCap,
  Award,
  Layers,
} from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import HtmlPreview from "./htmlPreview";
import { message, Modal, Tooltip } from "antd";
import SelectTemplate from "./SelectTemplate";
import checkPerformAction from "./checkPerformAction";
import { setShowPricing } from "../store/slices/subscriptionSlice";
import { LockClosedIcon } from "@heroicons/react/24/solid";
import axios from "axios";
import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import CoverLetter from "./CoverLetter";
import {
  setData,
  setJobData,
  setJobLoading,
  setSelectedApplicationKit,
} from "../store/slices/applicationKitSlice";
import Cookies from "js-cookie";
import AtsScorePanel from "./KitDetails/AtsScorePanel";
import ResumeDisplay from "./KitDetails/ResumeDisplay";
import TailoredResume from "./KitDetails/TailoredResume";
import { useNavigate } from "react-router-dom";

function ResumeDetailsModal({ onClose }) {
  const dispatch = useDispatch();
  const {
    showFullScreenModal,
    jobTitle,
    extractedDetails,
    templateName,
    analyzedData,
  } = useSelector((state) => state.resume);

  const { userProfileInfo } = useSelector((state) => state.auth);
  const { data, selectedApplicationKit, jobData } = useSelector(
    (state) => state.applicationKit
  );
  const [selectTemplate, setSelectTemplate] = useState(false);
  const { planDetails } = useSelector((state) => state.landing);
  const { subscriptionDetails } = useSelector((state) => state.subscription);
  const [submitDisable, setSubmitDisable] = useState(false);
  const [originalResumeData, setOriginalResumeData] = useState(null);
  const [recentlyEditedFields, setRecentlyEditedFields] = useState(new Set());
  const highlightTimeoutRef = useRef({});
  const [previewApplication, setPreviewApplication] = useState(null);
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
  const [selectedPages, setSelectedPages] = useState("default");
  const [baseTemplate, setBaseTemplate] = useState("");
  const [template, setTemplate] = useState("");
  const templateRef = useRef(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingSummaryShorter, setLoadingSummaryShorter] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(null);
  const [loadingIndexShorter, setLoadingIndexShorter] = useState(null);
  const [groupingSkills, setGroupingSkills] = useState(false);
  const [pdfDownloading, setPdfDownloading] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [docxPreviewUrl, setDocxPreviewUrl] = useState(null);
  const [showDocxPreview, setShowDocxPreview] = useState(false);
  const [docxDownloading, setDocxDownloading] = useState(false);
  const [showUnifiedPreview, setShowUnifiedPreview] = useState(false);
  const [unifiedPreviewLoading, setUnifiedPreviewLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("resume");
  const [textInput, setTextInput] = useState("");
  const [hasChanges, setHasChanges] = useState(false);
  const [regenerateDisable, setRegenerateDisable] = useState(false);
  const [coverLetter, setCoverLetter] = useState(
    Array.isArray(data?.coverLetter) ? data?.coverLetter : []
  );
  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [isSavingCompany, setIsSavingCompany] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    personalDetails: false,
    professionalSummary: true,
    employmentHistory: false,
    educationHistory: false,
    skills: false,
    customSections: false,
  });
  const [viewMode, setViewMode] = useState("edit");
  const navigate = useNavigate();

  console.log(data, "data in resume details modal");
  useEffect(() => {
    setTimeout(() => {
      fetch(`/templates/${resumeData?.templatename || "htmltemplate"}.html`)
        .then((response) => response.text())
        .then((html) => {
          setBaseTemplate(html);
        })
        .catch((error) => console.error("Error loading template:", error));
    }, 200);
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

  // Apply highlighting to the template when recently edited fields change
  useEffect(() => {
    if (!templateRef.current || recentlyEditedFields.size === 0) return;

    const highlightElements = () => {
      const container = templateRef.current;
      if (!container) return;

      // Remove previous highlights
      const previousHighlights = container.querySelectorAll(".field-highlight");
      previousHighlights.forEach((el) => {
        el.classList.remove("field-highlight");
        el.style.removeProperty("background-color");
      });

      // Helper function to wrap text nodes with highlight span
      const wrapTextWithHighlight = (text, className = "field-highlight") => {
        if (!text || text.length < 2) return;

        const walker = document.createTreeWalker(
          container,
          NodeFilter.SHOW_TEXT,
          {
            acceptNode: (node) => {
              return node.textContent.includes(text)
                ? NodeFilter.FILTER_ACCEPT
                : NodeFilter.FILTER_SKIP;
            },
          },
          false
        );

        const nodesToWrap = [];
        let node;
        while ((node = walker.nextNode())) {
          if (
            node.parentElement &&
            !node.parentElement.classList.contains(className)
          ) {
            nodesToWrap.push(node);
          }
        }

        nodesToWrap.forEach((textNode) => {
          const parent = textNode.parentElement;
          if (
            parent &&
            parent.tagName !== "SCRIPT" &&
            parent.tagName !== "STYLE"
          ) {
            parent.style.backgroundColor = "#fef08a";
            parent.style.transition = "background-color 3s ease-out";
            parent.style.borderRadius = "2px";
            parent.style.padding = "2px 4px";
            parent.style.display = "inline-block";
            parent.classList.add(className);
          }
        });
      };

      // Add new highlights based on recently edited fields
      recentlyEditedFields.forEach((fieldKey) => {
        if (fieldKey === "firstName" && resumeData.firstName) {
          wrapTextWithHighlight(resumeData.firstName);
        } else if (fieldKey === "lastName" && resumeData.lastName) {
          wrapTextWithHighlight(resumeData.lastName);
        } else if (fieldKey === "email" && resumeData.email) {
          wrapTextWithHighlight(resumeData.email);
        } else if (fieldKey === "phoneNumber" && resumeData.phoneNumber) {
          wrapTextWithHighlight(resumeData.phoneNumber);
        } else if (
          fieldKey === "appliedJobTitle" &&
          resumeData.appliedJobTitle
        ) {
          wrapTextWithHighlight(resumeData.appliedJobTitle);
        } else if (
          fieldKey === "linkedinProfile" &&
          resumeData.linkedinProfile
        ) {
          wrapTextWithHighlight(resumeData.linkedinProfile);
        } else if (fieldKey === "summary" && resumeData.summary) {
          // For summary, highlight the first few words as identifier
          const summaryPreview = resumeData.summary.substring(0, 30);
          wrapTextWithHighlight(summaryPreview);
        } else if (fieldKey.startsWith("experience-")) {
          const parts = fieldKey.split("-");
          const index = parseInt(parts[1]);
          const field = parts[2];
          const exp = resumeData?.experience?.[index];
          if (exp && exp[field]) {
            wrapTextWithHighlight(String(exp[field]));
          }
        } else if (fieldKey.startsWith("education-")) {
          const parts = fieldKey.split("-");
          const index = parseInt(parts[1]);
          const field = parts[2];
          const edu = resumeData?.education?.[index];
          if (edu && edu[field]) {
            wrapTextWithHighlight(String(edu[field]));
          }
        } else if (fieldKey.startsWith("skills-")) {
          const parts = fieldKey.split("-");
          const index = parseInt(parts[1]);
          const skill = resumeData?.skills?.[index];
          if (skill) {
            const skillName = skill?.name || skill;
            if (skillName) {
              wrapTextWithHighlight(String(skillName));
            }
          }
        } else if (fieldKey.startsWith("location-")) {
          const parts = fieldKey.split("-");
          const field = parts[1];
          const value = resumeData?.location?.[field];
          if (value) {
            wrapTextWithHighlight(String(value));
          }
        }
      });
    };

    // Delay highlighting slightly to ensure template is rendered
    const timeoutId = setTimeout(highlightElements, 150);

    return () => clearTimeout(timeoutId);
  }, [template, recentlyEditedFields, resumeData]);

  // console.log(resumeData, "resume data 118", selectedApplicationKit);
  // console.log(selectedApplicationKit, "selectedApplicationKit");
  useEffect(() => {
    if (extractedDetails) {
      const location = userProfileInfo?.profile?.location;

      setTimeout(() => {
        let updatedData = {
          ...extractedDetails,
          appliedJobTitle:
            extractedDetails?.appliedJobTitle ||
            selectedApplicationKit?.appliedjobtitle,
          currentposition: extractedDetails?.jobTitle,
          firstName:
            extractedDetails?.firstName ||
            userProfileInfo?.profile?.firstName ||
            "",
          lastName:
            extractedDetails?.lastName ||
            userProfileInfo?.profile?.lastName ||
            "",
          phoneNumber:
            extractedDetails?.phoneNumber ||
            userProfileInfo?.profile?.phoneNumber ||
            "",
          customSections: extractedDetails?.customSections ?? [],
          location: {
            address: extractedDetails?.location?.address,
            city:
              extractedDetails?.location?.city || typeof location === "string"
                ? location.split(",")?.[0]
                : "" || "",
            country:
              extractedDetails?.location?.country ||
              typeof location === "string"
                ? location.split(",")?.[1]
                : "" || "",
            postcode: extractedDetails?.location?.postcode,
          },
          linkedinProfile:
            resumeData?.linkedinProfile ||
            userProfileInfo?.profile?.linkedinProfile ||
            "",
          templatename: extractedDetails?.templatename || "",
        };
        setResumeData(updatedData);
        setOriginalResumeData(updatedData);
      }, 50);
    }
  }, [extractedDetails]);

  const generateDocx = async () => {
    const normalizeSkills = (input) => {
      if (!Array.isArray(input)) return [];

      // Check if the input is in array of strings format
      const isArrayOfStrings = input.every((item) => typeof item === "string");

      // Convert to [{ name: "skill1" }, ...]
      if (isArrayOfStrings) {
        return input.map((name) => ({ name }));
      }

      // Already in object format: remove other keys, keep only `name`
      return input.map((item) => ({
        name: item?.name || "",
      }));
    };
    try {
      const getInitials = (firstName, lastName) => {
        const firstInitial = firstName?.charAt(0)?.toUpperCase() || "";
        const lastInitial = lastName?.charAt(0)?.toUpperCase() || "";
        return firstInitial + lastInitial;
      };
      // console.log(
      //   getInitials(
      //     resumeData?.firstName || userProfileInfo?.profile?.firstName || "",
      //     resumeData?.lastName || userProfileInfo?.profile?.lastName || ""
      //   ),
      //   "get initials"
      // );
      const updatedResumeData = {
        ...resumeData,
        firstName:
          resumeData?.firstName || userProfileInfo?.profile?.firstName || "",
        lastName:
          resumeData?.lastName || userProfileInfo?.profile?.lastName || "",
        phoneNumber:
          resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber,
        // location: resumeData?.location || {
        //   address: "",
        //   city: userProfileInfo?.profile?.location?.split(",")?.[0] || "",
        //   country: userProfileInfo?.profile?.location?.split(",")?.[1] || "",
        //   postcode: "",
        // },
        linkedinProfile:
          resumeData?.linkedinProfile ||
          userProfileInfo?.profile?.linkedinProfile ||
          "",
        skills: normalizeSkills(resumeData?.skills),
        init: getInitials(
          resumeData?.firstName || userProfileInfo?.profile?.firstName || "",
          resumeData?.lastName || userProfileInfo?.profile?.lastName || ""
        ),
        location:
          resumeData?.location?.city +
            (resumeData?.location?.city &&
              resumeData?.location?.country &&
              ", ") +
            resumeData?.location?.country || userProfileInfo?.profile?.location,
        experience: resumeData.experience?.map((x) => ({
          from: x.from,
          companyName: x.companyName,
          to: x.to,
          position: x.position,
          keyAchievements: x.keyAchievements?.map((x) => ({
            keyAchievements: x,
          })),

          // typeof x.keyAchievements == "string"
          //   ? x.keyAchievements
          //   : x.keyAchievements?.join(""),
        })),
      };
      // console.log(
      //   updatedResumeData,
      //   "updated resume data",
      //   Object.keys(resumeData?.skills),
      //   normalizeSkills(resumeData?.skills)
      // );
      const templateName = resumeData?.templatename || "Harvard";
      const response = await fetch(`/templates/${templateName}.docx`);
      if (!response.ok) throw new Error("Failed to load DOCX template.");

      const templateBlob = await response.blob();
      const arrayBuffer = await templateBlob.arrayBuffer();

      const zip = new PizZip(arrayBuffer);
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });
      await doc.resolveData(updatedResumeData);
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
  const generateandDownloadDocx = async () => {
    try {
      const docxBlob = await generateDocx();
      // Create download link and trigger download
      const url = URL.createObjectURL(docxBlob);
      const a = document.createElement("a");

      const firstName = resumeData?.firstName || "User";
      const lastName = resumeData?.lastName || "Resume";
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const safeFirst = firstName?.replace(/\s+/g, "_") || "User";
      const safeLast = lastName?.replace(/\s+/g, "_") || "Resume";
      const company =
        (selectedApplicationKit?.company != undefined &&
          selectedApplicationKit?.company + "_") ||
        "Esteemed Organization_";
      const filename = `${company}${safeFirst}_${safeLast}_Resume_${timestamp}.docx`;

      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url); // cleanup
    } catch (error) {
      console.error("Error generating DOCX:", error);
      throw error;
    }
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

  const getChangedFields = (original, updated) => {
    const changes = {};
    Object.keys(updated).forEach((key) => {
      if (JSON.stringify(original[key]) !== JSON.stringify(updated[key])) {
        changes[key] = updated[key];
      }
    });
    return changes;
  };
  // const changes = getChangedFields(originalResumeData, resumeData);

  const handleSave = () => {
    setSubmitDisable(true);
    getAxios("patchcv", "patch", resumeData, false)
      .then((res) => {
        setSubmitDisable(false);
        // dispatch(setShowFullScreenModal(false));
        refreshApplications();
        // onClose();
        message.success("Cv data updated successfully");
      })
      .catch((e) => {
        setSubmitDisable(false);
        // console.log(e);
        message.error("Error while saving");
      });
  };

  const handleClose = () => {
    // Remove the history entry when closing
    if (window.history.state?.modalOpen) {
      window.history.back();
    }
    dispatch(setShowFullScreenModal(false));
    onClose();
  };

  // Handle browser back button
  useEffect(() => {
    if (showFullScreenModal) {
      // Push a new state when modal opens
      window.history.pushState({ modalOpen: true }, "");

      const handlePopState = (event) => {
        // Close modal when back button is pressed
        dispatch(setShowFullScreenModal(false));
        if (onClose) onClose();
      };

      window.addEventListener("popstate", handlePopState);

      return () => {
        window.removeEventListener("popstate", handlePopState);
      };
    }
  }, [showFullScreenModal, dispatch, onClose]);

  // Initialize company name from selectedApplicationKit
  useEffect(() => {
    if (selectedApplicationKit?.company) {
      setCompanyName(selectedApplicationKit.company);
    }
  }, [selectedApplicationKit]);

  // Handle company name update
  const handleUpdateCompany = async () => {
    if (!companyName.trim() || isSavingCompany) return;

    setIsSavingCompany(true);
    const payload = {
      Application_id: selectedApplicationKit._id,
      company: companyName.trim(),
    };

    try {
      await getAxios("updatecompnay", "post", payload, false, true);

      // Update the company name in selectedApplicationKit
      dispatch(
        setSelectedApplicationKit({
          ...selectedApplicationKit,
          company: companyName.trim(),
        })
      );
      if (jobData && Array.isArray(jobData)) {
        const updatedJobData = jobData.map((job) =>
          job._id === selectedApplicationKit._id
            ? { ...job, company: companyName.trim() }
            : job
        );
        dispatch(setJobData(updatedJobData));
      }
      message.success("Company name updated successfully");
      setIsEditingCompany(false);
    } catch (error) {
      console.error("Error updating company:", error);
      message.error("Failed to update company name");
    } finally {
      setIsSavingCompany(false);
    }
  };

  // Handle cancel editing company
  const handleCancelEditCompany = () => {
    setCompanyName(selectedApplicationKit?.company || "");
    setIsEditingCompany(false);
  };

  // Toggle section expand/collapse
  const toggleSection = (sectionName) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionName]: !prev[sectionName],
    }));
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

  const generateDocxCoverLetter = async () => {
    try {
      const templateName = "CoverLetter";
      const response = await fetch(`/templates/${templateName}.docx`);

      if (!response.ok) throw new Error("Failed to load DOCX template.");

      const firstName =
        selectedCV?.firstName || userProfileInfo?.profile?.firstName || "Jane";
      const lastName =
        selectedCV?.lastName || userProfileInfo?.profile?.lastName || "Doe";
      const fullName = `${firstName} ${lastName}`;

      const phone =
        selectedCV?.phoneNumber ||
        userProfileInfo?.profile?.phoneNumber ||
        "000-000-0000";

      const email =
        selectedCV?.email ||
        userProfileInfo?.profile?.email ||
        "user@example.com";

      // Safely handle coverLetter
      let coverText = "";
      if (Array.isArray(coverLetter)) {
        coverText = coverLetter.join("\n\n");
      } else if (typeof coverLetter === "string") {
        coverText = coverLetter;
      }

      // Add closing section
      // coverText += `\n\nBest regards,\n${fullName}`;

      const updatedCoverLetter = {
        name: fullName,
        phoneNumber: phone,
        email: email,
        coverLetter: coverText,
      };

      // console.log(updatedCoverLetter, "updatedCoverLetter");

      const templateBlob = await response.blob();
      const arrayBuffer = await templateBlob.arrayBuffer();

      const zip = new PizZip(arrayBuffer);
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });

      doc.setData(updatedCoverLetter);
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

  const handleDownloadDocxCoverLetter = async () => {
    setDocxDownloading(true);
    try {
      const docxBlob = await generateDocxCoverLetter();
      // Create download link and trigger download
      const url = URL.createObjectURL(docxBlob);
      const a = document.createElement("a");

      const firstName =
        selectedCV?.firstName || userProfileInfo?.profile?.firstName || "Cover";
      const lastName =
        selectedCV?.lastName || userProfileInfo?.profile?.lastNam || "Letter";
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const safeFirst = firstName?.replace(/\s+/g, "_");
      const safeLast = lastName?.replace(/\s+/g, "_");
      const company =
        (selectedApplicationKit?.company != undefined &&
          selectedApplicationKit?.company + "_") ||
        "Esteemed Organization_";
      const filename = `${company}${safeFirst}_${safeLast}_Coverletter_${timestamp}.docx`;

      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url); // cleanup
      message.success("DOCX downloaded successfully");
    } catch (error) {
      console.error("Error generating DOCX:", error);
      message.error("Failed to download DOCX");
    } finally {
      setDocxDownloading(false);
    }
  };

  const handleDownloadPDFCoverLetter = () => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const doc = new jsPDF("p", "mm", "a4");

    const marginLeft = 10;
    const marginTop = 20;
    const maxWidth = 190;
    const lineHeight = 8;
    let cursorY = marginTop;

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text(
      `${selectedCV?.firstName || userProfileInfo?.profile?.firstName || ""} ${
        selectedCV?.lastName || userProfileInfo?.profile?.lastName || ""
      }`,
      marginLeft,
      cursorY
    );
    cursorY += 10;

    // Contact Info
    doc.setFont("helvetica", "normal"); // closest match to Arial
    doc.setFontSize(12);
    doc.text(
      `${selectedCV?.phoneNumber || ""}  •   ${selectedCV?.email || ""}`,
      marginLeft,
      cursorY
    );
    cursorY += 10;

    // Horizontal line
    doc.setDrawColor(150, 150, 150);
    doc.line(marginLeft, cursorY, 200, cursorY);
    cursorY += 10;

    // Cover Letter Content
    doc.setFont("times", "normal");
    doc.setFontSize(12);

    coverLetter?.forEach((paragraph) => {
      let splitText = doc.splitTextToSize(
        paragraph.replace(/<\/?[^>]+(>|$)/g, ""),
        maxWidth
      );

      // Auto page break
      if (cursorY + splitText.length * lineHeight > 280) {
        doc.addPage();
        cursorY = marginTop;
      }

      // Simulated justification (if needed, still left-aligned)
      doc.text(splitText, marginLeft, cursorY);
      cursorY += splitText.length * lineHeight;
      cursorY += 2; // Extra spacing between paragraphs
    });

    const company =
      (selectedApplicationKit?.company != undefined &&
        selectedApplicationKit?.company + "_") ||
      "Esteemed Organization_";

    doc.save(
      company +
        (selectedCV?.firstName || userProfileInfo?.profile?.firstName || "") +
        " " +
        (selectedCV?.lastName || userProfileInfo?.profile?.lastName || "") +
        "_cover_letter_" +
        timestamp +
        ".pdf"
    );
  };

  const handleDownloadFromPreview = () => {
    if (!pdfPreviewUrl) return;

    const a = document.createElement("a");
    a.href = pdfPreviewUrl;
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const safeFirst = resumeData.firstName?.replace(/\s+/g, "_") || "User";
    const safeLast = resumeData.lastName?.replace(/\s+/g, "_") || "Resume";
    const company =
      (selectedApplicationKit?.company != undefined &&
        selectedApplicationKit?.company + "_") ||
      "Esteemed Organization_";
    let filename = `${company}${safeFirst}_${safeLast}_Resume_${timestamp}.pdf`;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    message.success("PDF downloaded successfully");
  };

  const closePdfPreview = () => {
    if (pdfPreviewUrl) {
      window.URL.revokeObjectURL(pdfPreviewUrl);
    }
    setPdfPreviewUrl(null);
    setShowPdfPreview(false);
  };

  const handlePreviewDocx = async () => {
    setDocxDownloading(true);
    try {
      const docxBlob = await generateDocx();
      const url = window.URL.createObjectURL(docxBlob);
      setDocxPreviewUrl(url);
      setShowDocxPreview(true);
      setDocxDownloading(false);
    } catch (error) {
      console.error("DOCX Preview Error:", error);
      message.error("Failed to load DOCX preview");
      setDocxDownloading(false);
    }
  };

  const downloadResume = async () => {
    try {
      const data = {
        resumeData: {
          templatename: "Harvard",
          firstName: "Jane",
          lastName: "Smith",
          email: "jane.smith@example.com",
          phoneNumber: "+1 (555) 987-6543",
          linkedinProfile: "linkedin.com/in/janesmith",
          appliedJobTitle: "Product Manager",
          format: "docx", // 👈 tell backend you want DOCX
          location: {
            city: "New York",
            country: "USA",
          },
          summary:
            "Dynamic product manager with 6+ years of experience in leading cross-functional teams and launching successful products.",
          experience: [
            {
              position: "Senior Product Manager",
              companyName: "Innovation Labs",
              from: "Mar 2021",
              to: "Present",
              keyAchievements: [
                "Launched 3 major product features increasing user engagement by 35%",
                "Managed product roadmap for team of 15 engineers",
                "Drove $2M in new revenue through strategic partnerships",
              ],
            },
          ],
          education: [
            {
              degree: "MBA in Business Administration",
              institution: "Stanford University",
              from: "Sep 2015",
              to: "Jun 2017",
              description: "Focus on Product Management",
            },
          ],
          skills: [
            { name: "Product Strategy" },
            { name: "Agile/Scrum" },
            { name: "Data Analysis" },
            { name: "User Research" },
          ],
        },
      };

      const response = await axios.post(
        "http://localhost:2000/pdf/resume/download",
        data,
        {
          responseType: "blob", // 👈 critical for binary data
        }
      );

      // Extract filename from backend headers if provided
      const contentDisposition = response.headers["content-disposition"];
      let filename = "resume.docx";
      if (contentDisposition) {
        const match = contentDisposition.match(/filename=(.+)$/);
        if (match && match[1]) filename = match[1];
      }

      // Create Blob and trigger download
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = filename.replace(/"/g, ""); // remove quotes if any
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  const handleDownloadFromDocxPreview = async () => {
    // console.log(resumeData, "resume data in docx download");
    // if (!docxPreviewUrl) return;

    // const a = document.createElement("a");
    // a.href = docxPreviewUrl;
    // const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    // const safeFirst = resumeData.firstName?.replace(/\s+/g, "_") || "User";
    // const safeLast = resumeData.lastName?.replace(/\s+/g, "_") || "Resume";
    // const company =
    //   (selectedApplicationKit?.company != undefined &&
    //     selectedApplicationKit?.company + "_") ||
    //   "Esteemed Organization_";
    // let filename = `${company}${safeFirst}_${safeLast}_Resume_${timestamp}.docx`;
    // a.download = filename;
    // document.body.appendChild(a);
    // a.click();
    // document.body.removeChild(a);
    // message.success("DOCX downloaded successfully");
    setDocxDownloading(true);
    const updatedResumeData = {
      ...resumeData,
      firstName:
        resumeData?.firstName || userProfileInfo?.profile?.firstName || "",
      lastName:
        resumeData?.lastName || userProfileInfo?.profile?.lastName || "",
      phoneNumber:
        resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber,
      location: resumeData?.location || {
        address: "",
        city: userProfileInfo?.profile?.location?.split(",")?.[0] || "",
        country: userProfileInfo?.profile?.location?.split(",")?.[1] || "",
        postcode: "",
      },
      linkedinProfile:
        resumeData?.linkedinProfile ||
        userProfileInfo?.profile?.linkedinProfile ||
        "",
      pageLimit: selectedPages === "default" ? null : selectedPages,
    };
    try {
      const blobData = await getAxios(
        "docconversion",
        "post",
        updatedResumeData,
        false,
        true
      );
      // new Blob([blobData], { type: "application/pdf" });

      // const updatedResumeData = JSON.stringify({
      //   resumeData: {
      //     ...resumeData,
      //     // templatename: "Harvard",
      //     pageLimit: null,
      //     firstName:
      //       resumeData?.firstName || userProfileInfo?.profile?.firstName || "",
      //     lastName:
      //       resumeData?.lastName || userProfileInfo?.profile?.lastName || "",
      //     phoneNumber:
      //       resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber,
      //     location: resumeData?.location || {
      //       address: "",
      //       city: userProfileInfo?.profile?.location?.split(",")?.[0] || "",
      //       country: userProfileInfo?.profile?.location?.split(",")?.[1] || "",
      //       postcode: "",
      //     },
      //     linkedinProfile:
      //       resumeData?.linkedinProfile ||
      //       userProfileInfo?.profile?.linkedinProfile ||
      //       "",
      //   },
      // });

      // let config = {
      //   method: "post",
      //   maxBodyLength: Infinity,
      //   url: "http://localhost:2000/pdf/resume/download-docx-template",
      //   headers: {
      //     "Content-Type": "application/json",
      //   },
      //   data: updatedResumeData,
      //   responseType: "blob", // 👈 Important for downloading files
      // };

      // axios
      //   .request(config)
      //   .then((response) => {
      // Create a blob URL
      const blob = new Blob([blobData], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const safeFirst = resumeData.firstName?.replace(/\s+/g, "_") || "User";
      const safeLast = resumeData.lastName?.replace(/\s+/g, "_") || "Resume";
      const company =
        (selectedApplicationKit?.company != undefined &&
          selectedApplicationKit?.company + "_") ||
        "Esteemed Organization_";
      let filename = `${company}${safeFirst}_${safeLast}_Resume_${timestamp}.docx`;
      link.download = filename; // 👈 Default file name
      document.body.appendChild(link);
      link.click();
      link.remove();
      message.success("DOCX downloaded successfully");
    } catch (error) {
      console.error("Error generating DOCX:", error);

      message.error("Failed to download DOCX");
      setDocxDownloading(false);
    } finally {
      setDocxDownloading(false);
    }

    // downloadResume();
  };

  const closeDocxPreview = () => {
    if (docxPreviewUrl) {
      window.URL.revokeObjectURL(docxPreviewUrl);
    }
    setDocxPreviewUrl(null);
    setShowDocxPreview(false);
  };

  const handleUnifiedPreview = async () => {
    setUnifiedPreviewLoading(true);
    try {
      const [pdfBlob, docxBlob] = await Promise.all([
        (async () => {
          const updatedResumeData = {
            ...resumeData,
            firstName:
              resumeData?.firstName ||
              userProfileInfo?.profile?.firstName ||
              "",
            lastName:
              resumeData?.lastName || userProfileInfo?.profile?.lastName || "",
            phoneNumber:
              resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber,
            location: resumeData?.location || {
              address: "",
              city: userProfileInfo?.profile?.location?.split(",")?.[0] || "",
              country:
                userProfileInfo?.profile?.location?.split(",")?.[1] || "",
              postcode: "",
            },
            linkedinProfile:
              resumeData?.linkedinProfile ||
              userProfileInfo?.profile?.linkedinProfile ||
              "",
            pageLimit: selectedPages === "default" ? null : selectedPages,
          };
          const blobData = await getAxios(
            "pdfconversion",
            "post",
            updatedResumeData,
            false,
            true
          );
          return new Blob([blobData], { type: "application/pdf" });
        })(),
        generateDocx(),
      ]);

      const pdfUrl = window.URL.createObjectURL(pdfBlob);
      const docxUrl = window.URL.createObjectURL(docxBlob);

      setPdfPreviewUrl(pdfUrl);
      setDocxPreviewUrl(docxUrl);
      setShowUnifiedPreview(true);
      setUnifiedPreviewLoading(false);
    } catch (error) {
      console.error("Preview Error:", error);
      message.error("Failed to load preview");
      setUnifiedPreviewLoading(false);
    }
  };

  const closeUnifiedPreview = () => {
    if (pdfPreviewUrl) {
      window.URL.revokeObjectURL(pdfPreviewUrl);
    }
    if (docxPreviewUrl) {
      window.URL.revokeObjectURL(docxPreviewUrl);
    }
    setPdfPreviewUrl(null);
    setDocxPreviewUrl(null);
    setShowUnifiedPreview(false);
  };

  const openSelectTemplate = () => {
    setSelectTemplate(true);
  };

  const closeSelectTemplate = () => {
    setSelectTemplate(false);
  };

  const generateAISummary = async () => {
    setLoadingSummary(true); // ✅ Show loading state
    try {
      const response = await getAxios(
        "summary",
        "post",
        {
          summary: resumeData.summary,
          type: data?.templates?.tailored_for || "standard",
        },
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

  const shortenSummary = async () => {
    setLoadingSummaryShorter(true); // ✅ Show loading state
    try {
      const response = await getAxios(
        "shorter-resume",
        "post",
        {
          section: "summary",
          content: resumeData.summary,
        },
        false
      );
      message.success("Summary shortened successfully");
      setResumeData((prev) => ({
        ...prev,
        summary: response?.[0].content, // ✅ Update summary with API response
      }));
    } catch (error) {
      console.error("Error shortening summary:", error);
      message.error("Failed to shorten summary. Please try again.");
    } finally {
      setLoadingSummaryShorter(false); // ✅ Remove loading state
    }
  };

  const handleGenerateAchievements = async (index, achievements) => {
    try {
      setLoadingIndex(index); // Set loading state
      const response = await await getAxios(
        "expe",
        "post",
        {
          experience: achievements,
          type: data?.templates?.tailored_for || "standard",
        },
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

  const shortenAchievements = async (index, achievements) => {
    try {
      setLoadingIndexShorter(index); // Set loading state
      const response = await await getAxios(
        "shorter-resume",
        "post",
        {
          section: "Experience",
          content: achievements,
        },
        false
      );
      message.success("Achievements shortened successfully");
      const sentences = response?.[0]?.content
        ?.split(".")
        .map((sentence) => sentence.trim())
        .filter((sentence) => sentence.length > 0)
        .map((sentence) => sentence + ".");
      setResumeData((prev) => {
        const updatedExperience = prev.experience.map((exp, expIndex) =>
          expIndex === index
            ? {
                ...exp,
                keyAchievements: sentences, // API response
              }
            : exp
        );

        return { ...prev, experience: updatedExperience };
      });

      setLoadingIndexShorter(null); // Reset loading state
    } catch (error) {
      console.error("Error shortening achievements:", error);
      setLoadingIndexShorter(null);
      message.error("Error shortening achievements");
    }
  };

  const handleGroupSkills = async () => {
    setGroupingSkills(true);
    try {
      const response = await getAxios(
        "group_skills",
        "post",
        {
          skills: resumeData.skills,
        },
        false
      );

      // console.log(response, "grouped skills response");
      message.success("Skills grouped successfully");
      setResumeData((prev) => ({
        ...prev,
        skills: response || response?.skills || prev.skills,
      }));
    } catch (error) {
      // console.error("Error grouping skills:", error);
      message.error("Failed to group skills. Please try again.");
    } finally {
      setGroupingSkills(false);
    }
  };
  // console.log(resumeData, "resume Data");
  const canSelectTemplate = checkPerformAction(
    planDetails,
    subscriptionDetails,
    "selectTemplate"
  );

  const userid = Cookies.get("userid");

  const handleSaveCoverLetter = async () => {
    setSubmitDisable(true);
    try {
      const postData = {
        appkitid: data?.application_kit_id,
        coverLetter: coverLetter,
      };
      await getAxios("patchCL", "patch", postData, false)
        .then(async (res) => {
          await refreshApplications();
          setSubmitDisable(false);
          // await handleClose();
          dispatch(
            setData({
              ...data, // Spread the current state
              coverLetter: res?.[0]?.coverLetter, // Update only coverLetter
            })
          );
          message.success("Cover letter updated successfully!");
          setHasChanges(false);
        })
        .catch((e) => {
          console.log(e);
        });
    } catch (error) {
      console.error("Error saving cover letter:", error);
    }
  };

  const selectedCV = {
    coverLetter: data?.coverLetter,
    firstName:
      data?.templates?.firstName || userProfileInfo?.profile?.firstName || "",
    lastName:
      data?.templates?.lastName || userProfileInfo?.profile?.lastName || "",
    phoneNumber:
      data?.templates?.phoneNumber ||
      userProfileInfo?.profile?.phoneNumber ||
      "",
    email: data?.templates?.email,
    application_kit_id: data?.application_kit_id,
  };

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

  function convertResumeToPreviewApplication(resumeData) {
    return {
      firstName: resumeData.firstName || "",
      lastName: resumeData.lastName || "",
      appliedJobTitle: resumeData.appliedJobTitle || "",
      email: resumeData.email || "",
      location: resumeData.location || {
        address: "",
        city: "",
        country: "",
        postcode: "",
      },
      phoneNumber: resumeData.phoneNumber || "",
      linkedinProfile: resumeData.linkedinProfile || "",
      blog: resumeData.blog || "",
      portfolio: resumeData.portfolio || "",
      twitterProfile: null,
      currentPosition: resumeData.currentPosition || "",
      summary: resumeData.summary || "",

      // --- Skills → array of { name, proficiency }
      skills: (resumeData.skills || []).map((skill) => ({
        name: skill,
        proficiency: "1",
      })),

      // --- Experience → Preview format
      experience: (resumeData.experience || []).map((exp) => ({
        from: exp.from || "",
        companyName: exp.companyName || "",
        to: exp.to || "",
        position: exp.position || "",
        keyAchievements: exp.responsibilities || [],
      })),

      // --- Education → Preview format
      education: (resumeData.education || []).map((edu) => ({
        degree: edu.degree || "",
        institution: edu.institution || "",
        from: edu.from || "",
        to: edu.to || "",
        city: edu.city || "",
        region: edu.region || "",
        description: edu.description || "",
      })),

      certifications: resumeData.certifications || [],
      communication: resumeData.communication || "",
      leadership: resumeData.leadership || "",
      references: resumeData.references || "",
      awardsandAcknowledgements: resumeData.awardsandAcknowledgements || [],
      interests: resumeData.interests || [],

      achievements: resumeData.achievements || [],

      // --- Others → already in required format
      others: resumeData.others || [],

      // --- Custom Sections conversion (only Achievements in your sample)
      customSections: (resumeData.customSections || []).map((section) => ({
        id: section.id || Math.random(),
        title: section.title,
        items: (section.items || []).map((i) => ({
          description: i.description || "",
          name: i.name || "",
          location: i.location || "",
          startDate: i.startDate || "",
          endDate: i.endDate || "",
        })),
      })),

      // Additional fields required in preview structure
      tailored_for: "dev",
      missing_keywords: [], // You can fill based on your AI logic
      address: resumeData?.location?.address || "",
      templatename: resumeData.templatename || "",
    };
  }

  function updateTailoredFields(alldata, resumeData) {
    console.log(resumeData, "updating tailored fields");
    return {
      ...alldata,

      // Replace with resumeData summary
      Tsummary: resumeData.summary || alldata.Tsummary,

      // Replace with resumeData skills
      Tskills: resumeData.skills || alldata.Tskills,

      // Replace with resumeData education
      Teducation: resumeData.education || alldata.Teducation,

      // Replace with resumeData experience
      Texperience: (resumeData.experience || []).map((exp) => ({
        companyName: exp.companyName || "",
        position: exp.position || "",
        from: exp.from || "",
        to: exp.to || "",
        keyAchievements: exp.keyAchievements || [],
      })),
      TcustomSections: resumeData.customSections || [],
    };
  }
  console.log(
    data,
    "check data on 1692",
    selectedApplicationKit,
    "selectedApplicationKit",
    analyzedData,
    "analyzed data",
    extractedDetails,
    "extracted details"
  );

  const handleBeforeAfterPreview = async () => {
    setViewMode("comparison");
    const application =
      Object.keys(selectedApplicationKit).length == 2
        ? analyzedData
        : selectedApplicationKit;
    // console.log(application?.Cv_data, "application data 453", application);
    try {
      const location = userProfileInfo?.profile?.location;

      let updatedData = {
        ...application?.Cv_data,
        appliedJobTitle:
          application?.Cv_data?.appliedJobTitle || application?.appliedjobtitle,
        currentposition: application?.Cv_data?.jobTitle,
        firstName:
          application?.Cv_data?.firstName ||
          userProfileInfo?.profile?.firstName ||
          "",
        lastName:
          application?.Cv_data?.lastName ||
          userProfileInfo?.profile?.lastName ||
          "",
        phoneNumber:
          application?.Cv_data?.phoneNumber ||
          userProfileInfo?.profile?.phoneNumber ||
          "",
        customSections: application?.Cv_data?.customSections ?? [],
        location: {
          address: application?.Cv_data?.location?.address,
          city:
            application?.Cv_data?.location?.city || typeof location === "string"
              ? location.split(",")?.[0]
              : "" || "",
          country:
            application?.Cv_data?.location?.country ||
            typeof location === "string"
              ? location.split(",")?.[1]
              : "" || "",
          postcode: application?.Cv_data?.location?.postcode,
        },
        linkedinProfile:
          application?.Cv_data?.linkedinProfile ||
          userProfileInfo?.profile?.linkedinProfile ||
          "",
        templatename: application?.Cv_data?.templatename || "",
        experience: application?.Cv_data?.experience?.map((x) => ({
          from: x.from,
          companyName: x.companyName,
          to: x.to,
          position: x.position,
          responsibilities: Array.isArray(x.responsibilities)
            ? x.responsibilities
            : Array.isArray(x.keyAchievements)
            ? x.keyAchievements
            : typeof x.responsibilities === "string"
            ? x.responsibilities
                .split(".")
                .map((s) => s.trim())
                .filter(Boolean)
            : typeof x.keyAchievements === "string"
            ? x.keyAchievements
                .split(".")
                .map((s) => s.trim())
                .filter(Boolean)
            : [],
          // typeof x.keyAchievements == "string"
          //   ? x.keyAchievements
          //   : x.keyAchievements?.join(""),
        })),
      };
      const updatedAlldata = updateTailoredFields(application, resumeData);
      // alldata: updatedAlldata,

      setPreviewApplication({
        alldata: updatedAlldata,
        previewApplication: updatedData,
        // resumeData: convertResumeToPreviewApplication(resumeData),
      });
    } catch (error) {
      console.error("Error preparing before/after preview:", error);
      message.error("Failed to prepare before/after comparison.");
    }
  };

  const convertedResume = convertResumeToPreviewApplication(resumeData);
  console.log(data, "resume missing keyword");
  return (
    <>
      {/* <Transition.Root show={showFullScreenModal} as={Fragment} unmount={false}>
        <Dialog
          as="div"
          className="fixed inset-0 z-50 flex items-center justify-center"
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
           
          </Dialog.Panel>
        </Dialog>
      </Transition.Root> */}
      {/* <Transition.Root show={showFullScreenModal} as={Fragment} unmount={false}> */}
      {/* <Transition.Root show={showFullScreenModal} as={Fragment} unmount={false}> */}
      {/* <Dialog
        open={showFullScreenModal}
        as="div"
        className="fixed inset-0 z-50"
        onClose={() => {}}
      >
        <Dialog.Panel className="inset-0 w-full min-h-screen flex flex-col bg-gray-100 overflow-y-auto"> */}
      {/* <Transition.Root show={showFullScreenModal} as={Fragment} unmount={false}>
        <Dialog
          as="div"
          className="fixed inset-0 z-50 flex items-center justify-center"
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
          <Dialog.Panel className="fixed inset-0 w-full min-h-screen flex flex-col bg-gray-100 overflow-y-auto"> */}
      <Modal
        open={showFullScreenModal}
        // onCancel={() => setIsModalOpen(false)}
        footer={null}
        closable={false}
        width="100%"
        style={{
          top: 0,
          padding: 0,
          height: "100vh",
          maxWidth: "100vw",
          margin: 0,
        }}
        bodyStyle={{
          height: "100vh",
          padding: 0,
          margin: 0,
          backgroundColor: "#f3f4f6", // same as bg-gray-100
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Sticky Header with Toggle and Close Button */}
        <div className="flex-shrink-0 bg-gray-100 border-b border-gray-200 py-4 flex items-center justify-center relative">
          {/* Close button */}
          <button
            type="button"
            className="absolute right-4 p-2 hover:bg-gray-300 rounded-full transition-colors"
            onClick={handleClose}
            aria-label="Close"
          >
            <XMarkIcon className="w-6 h-6 text-gray-700" />
          </button>

          {/* View Mode Toggle - Centered */}
          <div className="bg-gray-200 rounded-full p-1 flex">
            <button
              onClick={() => handleBeforeAfterPreview()}
              className={`px-6 py-2 text-sm rounded-full transition-all duration-200 font-medium ${
                viewMode === "comparison"
                  ? "bg-white text-primarybtn shadow"
                  : "text-gray-600 hover:text-primarybtn"
              }`}
            >
              CV Comparison
            </button>
            <button
              onClick={() => setViewMode("edit")}
              className={`px-6 py-2 text-sm rounded-full transition-all duration-200 font-medium ${
                viewMode === "edit"
                  ? "bg-white text-primarybtn shadow"
                  : "text-gray-600 hover:text-primarybtn"
              }`}
            >
              Edit & Preview
            </button>
          </div>
        </div>

        {/* Main Section: Left (Form) & Right (Preview) */}
        <div className="flex-1 overflow-hidden relative">
          <AnimatePresence initial={false}>
            {viewMode === "edit" ? (
              <motion.div
                key="edit-view"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className="flex flex-col sm:flex-row absolute inset-0"
              >
                {/* Left Side: Editable Form */}
                <div
                  className="w-full sm:w-[50%] p-6 shadow-sm overflow-y-auto overflow-x-hidden h-full scrollbar-hide"
                  style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                >
                  {/* Instructional Header */}
                  {/* <div className="mb-4 p-3 bg-blue-50 border-l-4 border-blue-500 rounded">
                  <p className="text-sm text-blue-800 font-medium">
                    ✏️ Edit your resume here — changes appear instantly on the right →
                  </p>
                </div> */}
                  {/* Header Section */}
                  <div className="px-6 py-4 bg-gray-100">
                    <div className="flex items-center space-x-4">
                      <button
                        type="button"
                        className="p-2 hover:bg-gray-300 rounded"
                        onClick={handleClose}
                      >
                        <ArrowUturnLeftIcon className="w-6 h-6 text-gray-700" />
                      </button>
                      <div className="flex flex-col">
                        <h2 className="text-lg font-semibold">
                          {resumeData?.firstName} {resumeData?.lastName} {" - "}
                          {resumeData?.appliedJobTitle}
                        </h2>
                        <div className="flex items-center gap-2 mt-1">
                          {isEditingCompany ? (
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-600">
                                Applied for {resumeData?.appliedJobTitle} at
                              </span>
                              <input
                                type="text"
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") handleUpdateCompany();
                                  if (e.key === "Escape")
                                    handleCancelEditCompany();
                                }}
                                placeholder="Enter company name"
                                className="px-3 py-1 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                autoFocus
                              />
                              <button
                                onClick={handleUpdateCompany}
                                disabled={
                                  isSavingCompany || !companyName.trim()
                                }
                                className="p-1 text-green-600 hover:text-green-700 disabled:opacity-50"
                                title="Save"
                              >
                                <CheckCircleIcon className="w-5 h-5" />
                              </button>
                              <button
                                onClick={handleCancelEditCompany}
                                disabled={isSavingCompany}
                                className="p-1 text-red-600 hover:text-red-700"
                                title="Cancel"
                              >
                                <XMarkIcon className="w-5 h-5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">
                                  Applied for{" "}
                                  <span className="font-medium text-gray-900">
                                    {resumeData?.appliedJobTitle}
                                  </span>{" "}
                                  at{" "}
                                  <span className="font-medium text-gray-900">
                                    {companyName || "No company"}
                                  </span>
                                </span>
                                <button
                                  onClick={() => setIsEditingCompany(true)}
                                  className={`p-1.5 rounded-md transition-all duration-200 bg-blue-100 text-blue-600 hover:bg-blue-200 animate-pulse"`}
                                  title="Edit company name"
                                >
                                  <PencilIcon className="w-4 h-4" />
                                </button>
                              </div>
                              {(!companyName ||
                                companyName === "No company") && (
                                <span className="text-xs text-blue-600 italic flex items-center gap-1">
                                  <svg
                                    className="w-3 h-3"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                  Click the icon to add company name
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* <p className="text-center text-sm font-semibold text-black-500">
                US Englishf
              </p> */}
                  <AtsScorePanel keywords={resumeData?.missing_keywords} />
                  {/* <div className="mt-3 mb-6 bg-white p-5 rounded-xl shadow-sm">
                  <div className="text-center text-base font-semibold text-gray-800">
                    ATS Score
                  </div>
                  <div className="flex items-center justify-between text-sm font-medium text-gray-800">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-black">45%</p>
                      <p className="text-xs text-gray-600">Initial score</p>
                    </div>

                    <div className="text-center">
                      <p className="text-2xl font-bold text-black">100%</p>
                      <p className="text-xs text-gray-600">Tailored</p>
                    </div>
                  </div>

                  <div className="w-full h-[2px] bg-green-500 my-3"></div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-800 mb-2">
                      Keywords added
                    </h3>
                    <div className="grid grid-cols-3 gap-y-2 text-sm text-gray-700">
                      {[
                        "Keyword 1",
                        "Longest Keyword 5",
                        "Keyword 23",
                        "Keyword 2",
                        "Keyword 3",
                        "Keyword 2223",
                        "Longest Keyword 5",
                        "Keyword 56",
                        "Keyword 4",
                        "Keyword 4",
                      ].map((keyword, idx) => (
                        <div key={idx} className="flex items-center space-x-1">
                          <span className="text-green-500">✔</span>
                          <span>{keyword}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div> */}
                  {/* <div className="mt-3 mb-3 bg-white p-3 rounded-lg shadow-sm">
                  <div className="flex items-center justify-between">
                    <Tooltip title="Your resume meets ATS and recruiter standards">
                      <span className="text-sm font-semibold text-gray-700">
                        100% Resume Score
                      </span>
                    </Tooltip>
                    
                  </div>
                  <div className="w-full bg-gray-300 rounded-full h-2 mt-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: "100%" }}
                    ></div>
                  </div>
                </div> */}
                  <div className="bg-white px-6 py-4">
                    <div
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => toggleSection("personalDetails")}
                    >
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <User className="w-5 h-5" /> Personal Details
                        <span className="text-xs text-gray-500 font-normal">
                          (Click to expand & edit)
                        </span>
                      </h3>
                      {expandedSections.personalDetails ? (
                        <ChevronUpIcon className="w-5 h-5 text-gray-500 transition-transform duration-300" />
                      ) : (
                        <ChevronDownIcon className="w-5 h-5 text-gray-500 transition-transform duration-300" />
                      )}
                    </div>
                    <div
                      className={`overflow-hidden transition-all duration-300 ease-in-out ${
                        expandedSections.personalDetails
                          ? "max-h-[2000px] opacity-100"
                          : "max-h-0 opacity-0"
                      }`}
                    >
                      <div className="grid grid-cols-2 gap-4 mt-2">
                        <div>
                          <label className="block text-sm text-gray-500 mb-1">
                            Wanted Job Title
                          </label>
                          <input
                            type="text"
                            value={resumeData?.appliedJobTitle || ""}
                            onChange={(e) =>
                              handleChange("appliedJobTitle", e.target.value)
                            }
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
                            onChange={(e) =>
                              handleChange("firstName", e.target.value)
                            }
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
                            onChange={(e) =>
                              handleChange("lastName", e.target.value)
                            }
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
                            onChange={(e) =>
                              handleChange("email", e.target.value)
                            }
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
                            onChange={(val) => handleChange("phoneNumber", val)}
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-500 mb-1">
                            LinkedIn Profile
                          </label>
                          <input
                            type="text"
                            value={resumeData?.linkedinProfile || ""}
                            onChange={(e) =>
                              handleChange("linkedinProfile", e.target.value)
                            }
                            className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-2">
                        <div>
                          <label className="block text-sm text-gray-500 mb-1">
                            Address
                          </label>
                          <input
                            type="text"
                            value={resumeData?.location?.address || ""}
                            onChange={(e) =>
                              handleLocationChange("address", e.target.value)
                            }
                            className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-500 mb-1">
                            City
                          </label>
                          <input
                            type="text"
                            value={resumeData?.location?.city || ""}
                            onChange={(e) =>
                              handleLocationChange("city", e.target.value)
                            }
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
                            onChange={(e) =>
                              handleLocationChange("country", e.target.value)
                            }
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
                            onChange={(e) =>
                              handleLocationChange("postcode", e.target.value)
                            }
                            className="w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn"
                          />
                        </div>
                      </div>
                    </div>
                    {/* Divider */}
                    <hr className="my-8 border-gray-300" />
                    {/* Professional Summary */}
                    <div className="mt-6">
                      <div
                        className="flex items-center justify-between cursor-pointer"
                        onClick={() => toggleSection("professionalSummary")}
                      >
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                          <FileText className="w-5 h-5" /> Professional Summary
                          <span className="text-xs text-gray-500 font-normal">
                            (Click to expand & edit)
                          </span>
                        </h3>
                        <div className="flex items-center gap-2">
                          {expandedSections.professionalSummary && (
                            <div className="flex gap-2 mr-4">
                              <button
                                className="flex items-center gap-2 px-3 py-1 rounded-2xl text-black font-normal transition-all duration-300 hover:bg-gray-200 text-aibuttons"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  generateAISummary();
                                }}
                                disabled={
                                  loadingSummary || loadingSummaryShorter
                                }
                              >
                                {loadingSummary ? (
                                  <span className="text-sm">
                                    Regenerating...
                                  </span>
                                ) : (
                                  <>
                                    <SparklesIcon className="w-4 h-4" />
                                    Regenerate
                                  </>
                                )}
                              </button>
                              <button
                                className="flex items-center gap-2 px-3 py-1 rounded-2xl text-black font-normal transition-all duration-300 hover:bg-gray-200 text-aibuttons"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  shortenSummary();
                                }}
                                disabled={
                                  loadingSummary || loadingSummaryShorter
                                }
                              >
                                {loadingSummaryShorter ? (
                                  <span className="text-sm">Processing...</span>
                                ) : (
                                  <>
                                    <SparklesIcon className="w-4 h-4" />
                                    Make Shorter
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                          {expandedSections.professionalSummary ? (
                            <ChevronUpIcon className="w-5 h-5 text-gray-500 transition-transform duration-300" />
                          ) : (
                            <ChevronDownIcon className="w-5 h-5 text-gray-500 transition-transform duration-300" />
                          )}
                        </div>
                      </div>
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                          expandedSections.professionalSummary
                            ? "max-h-[500px] opacity-100"
                            : "max-h-0 opacity-0"
                        }`}
                      >
                        <textarea
                          value={resumeData.summary || ""}
                          onChange={(e) =>
                            handleChange("summary", e.target.value)
                          }
                          className="mt-2 w-full p-3 border rounded-md h-24 focus:ring-primarybtn focus:border-primarybtn"
                        />
                      </div>
                    </div>
                    {/* Divider */}
                    <hr className="my-8 border-gray-300" />
                    {/* Employment History */}
                    <div className="mt-6">
                      <div
                        className="flex items-center justify-between cursor-pointer"
                        onClick={() => toggleSection("employmentHistory")}
                      >
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                          <Briefcase className="w-5 h-5" /> Employment History
                          <span className="text-xs text-gray-500 font-normal">
                            (Click to expand & edit)
                          </span>
                        </h3>
                        {expandedSections.employmentHistory ? (
                          <ChevronUpIcon className="w-5 h-5 text-gray-500 transition-transform duration-300" />
                        ) : (
                          <ChevronDownIcon className="w-5 h-5 text-gray-500 transition-transform duration-300" />
                        )}
                      </div>
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                          expandedSections.employmentHistory
                            ? "max-h-[10000px] opacity-100"
                            : "max-h-0 opacity-0"
                        }`}
                      >
                        <div className="flex justify-end mt-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAddEmployment();
                            }}
                            className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                          >
                            <PlusIcon className="h-4 w-4 mr-1" />
                            Add Job
                          </button>
                        </div>
                        {resumeData?.experience?.map((job, index) => (
                          <div
                            key={`employment-${index}`}
                            className="mt-4 p-4 bg-white shadow-lg border rounded-lg relative"
                          >
                            <button
                              type="button"
                              onClick={() => handleDeleteEmployment(index)}
                              className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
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
                                  onChange={(e) =>
                                    handleArrayChange(
                                      "experience",
                                      index,
                                      "position",
                                      e.target.value
                                    )
                                  }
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
                                  onChange={(e) =>
                                    handleArrayChange(
                                      "experience",
                                      index,
                                      "companyName",
                                      e.target.value
                                    )
                                  }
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
                                  onChange={(date) =>
                                    handleArrayChange(
                                      "experience",
                                      index,
                                      "from",
                                      date
                                        ? `${String(
                                            date.getMonth() + 1
                                          ).padStart(
                                            2,
                                            "0"
                                          )}/${date.getFullYear()}`
                                        : "" // ✅ Store as MM/YYYY
                                    )
                                  }
                                  dateFormat="MM/yyyy" // ✅ Display Month/Year only
                                  showMonthYearPicker // ✅ Month & Year Picker Only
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
                                    onChange={(date) =>
                                      handleArrayChange(
                                        "experience",
                                        index,
                                        "to",
                                        date
                                          ? `${String(
                                              date.getMonth() + 1
                                            ).padStart(
                                              2,
                                              "0"
                                            )}/${date.getFullYear()}`
                                          : "" // ✅ Store as MM/YYYY
                                      )
                                    }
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
                                    onClick={() =>
                                      handleArrayChange(
                                        "experience",
                                        index,
                                        "to",
                                        job.to === "Present" ? "" : "Present"
                                      )
                                    }
                                  >
                                    {job.to === "Present" ? "Undo" : "Present"}
                                  </button>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <label className="block text-sm text-gray-500 mt-3 mb-1">
                                Description
                              </label>
                              <div className="flex gap-2">
                                <button
                                  onClick={() =>
                                    handleGenerateAchievements(
                                      index,
                                      job?.keyAchievements
                                    )
                                  }
                                  className="flex items-center gap-2 px-3 py-1 rounded-2xl text-black font-normal transition-all duration-300 hover:bg-gray-200 text-aibuttons mt-2"
                                  disabled={
                                    loadingIndex === index ||
                                    loadingIndexShorter === index
                                  }
                                >
                                  {loadingIndex === index ? (
                                    <span className="text-sm">
                                      Regenerating...
                                    </span>
                                  ) : (
                                    <>
                                      <SparklesIcon className="w-4 h-4" />
                                      Regenerate
                                    </>
                                  )}
                                </button>
                                <button
                                  onClick={() =>
                                    shortenAchievements(
                                      index,
                                      job?.keyAchievements
                                    )
                                  }
                                  className="flex items-center gap-2 px-3 py-1 rounded-2xl text-black font-normal transition-all duration-300 hover:bg-gray-200 text-aibuttons mt-2"
                                  disabled={
                                    loadingIndex === index ||
                                    loadingIndexShorter === index
                                  }
                                >
                                  {loadingIndexShorter === index ? (
                                    <span className="text-sm">
                                      Processing...
                                    </span>
                                  ) : (
                                    <>
                                      <SparklesIcon className="w-4 h-4" />
                                      Make Shorter
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* {(job?.keyAchievements || []).map(
                        (achievement, achIndex) => (
                          <div
                            key={`achievement-${index}-${achIndex}`}
                            className="flex items-center mt-2"
                          >
                            <textarea
                              value={achievement || ""}
                              onChange={(e) => {
                                setResumeData((prev) => {
                                  // ✅ Update state immutably
                                  const updatedExperience = prev.experience.map(
                                    (exp, expIndex) =>
                                      expIndex === index
                                        ? {
                                            ...exp,
                                            keyAchievements:
                                              exp.keyAchievements.map(
                                                (ach, i) =>
                                                  i === achIndex
                                                    ? e.target.value
                                                    : ach
                                              ),
                                          }
                                        : exp
                                  );

                                  return {
                                    ...prev,
                                    experience: updatedExperience,
                                  };
                                });
                              }}
                              className="mt-2 w-full p-3 border rounded-md h-20 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setResumeData((prev) => {
                                  // ✅ Properly remove item
                                  const updatedExperience = prev.experience.map(
                                    (exp, expIndex) =>
                                      expIndex === index
                                        ? {
                                            ...exp,
                                            keyAchievements:
                                              exp.keyAchievements.filter(
                                                (_, i) => i !== achIndex
                                              ),
                                          }
                                        : exp
                                  );

                                  return {
                                    ...prev,
                                    experience: updatedExperience,
                                  };
                                });
                              }}
                              className="ml-2 text-red-500 hover:text-red-700"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          </div>
                        )
                      )} */}
                            <textarea
                              value={(job?.keyAchievements || []).join("\n")} // Display achievements as text
                              onChange={(e) => {
                                setResumeData((prev) => {
                                  // ✅ Convert textarea input into an array (split by new lines)
                                  const updatedExperience = prev.experience.map(
                                    (exp, expIndex) =>
                                      expIndex === index
                                        ? {
                                            ...exp,
                                            keyAchievements:
                                              e.target.value.split("\n"), // Convert text to array
                                          }
                                        : exp
                                  );

                                  return {
                                    ...prev,
                                    experience: updatedExperience,
                                  };
                                });
                              }}
                              placeholder="Enter achievements, each on a new line"
                              className="mt-2 w-full p-3 border rounded-md h-32 focus:ring-primarybtn focus:border-primarybtn"
                            />
                            {/* Button to add a new Key Achievement */}
                            {/* <button
                        type="button"
                        onClick={() => {
                          setResumeData((prev) => {
                            // ✅ Create a new experience array
                            const updatedExperience = prev.experience.map(
                              (exp, expIndex) =>
                                expIndex === index
                                  ? {
                                      ...exp,
                                      keyAchievements: [
                                        ...(exp.keyAchievements || []),
                                        "",
                                      ], // ✅ Append new empty string
                                    }
                                  : exp
                            );

                            return { ...prev, experience: updatedExperience }; // ✅ Ensure a new state object
                          });
                        }}
                        className="mt-3 px-3 py-1 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
                      >
                        <PlusIcon className="h-4 w-4 inline mr-1" />
                        Add Achievement
                      </button> */}
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Divider */}
                    <hr className="my-8 border-gray-300" />

                    <div className="mt-6">
                      <div
                        className="flex items-center justify-between cursor-pointer"
                        onClick={() => toggleSection("educationHistory")}
                      >
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                          <GraduationCap className="w-5 h-5" /> Education
                          History
                          <span className="text-xs text-gray-500 font-normal">
                            (Click to expand & edit)
                          </span>
                        </h3>
                        {expandedSections.educationHistory ? (
                          <ChevronUpIcon className="w-5 h-5 text-gray-500 transition-transform duration-300" />
                        ) : (
                          <ChevronDownIcon className="w-5 h-5 text-gray-500 transition-transform duration-300" />
                        )}
                      </div>
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                          expandedSections.educationHistory
                            ? "max-h-[10000px] opacity-100"
                            : "max-h-0 opacity-0"
                        }`}
                      >
                        <div className="flex justify-end mt-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAddEducation();
                            }}
                            className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                          >
                            <PlusIcon className="h-4 w-4 mr-1" />
                            Add Education
                          </button>
                        </div>
                        {resumeData?.education?.map((education, index) => (
                          <div
                            key={`education-${index}`}
                            className="mt-4 p-4 bg-white shadow-lg border rounded-lg relative"
                          >
                            <button
                              type="button"
                              onClick={() => handleDeleteEducation(index)}
                              className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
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
                                  onChange={(e) =>
                                    handleArrayChange(
                                      "education",
                                      index,
                                      "degree",
                                      e.target.value
                                    )
                                  }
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
                                  onChange={(e) =>
                                    handleArrayChange(
                                      "education",
                                      index,
                                      "institution",
                                      e.target.value
                                    )
                                  }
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
                                  onChange={(date) =>
                                    handleArrayChange(
                                      "education",
                                      index,
                                      "from",
                                      date
                                        ? `${String(
                                            date.getMonth() + 1
                                          ).padStart(
                                            2,
                                            "0"
                                          )}/${date.getFullYear()}`
                                        : "" // ✅ Store as MM/YYYY
                                    )
                                  }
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
                                    onChange={(date) =>
                                      handleArrayChange(
                                        "education",
                                        index,
                                        "to",
                                        date
                                          ? `${String(
                                              date.getMonth() + 1
                                            ).padStart(
                                              2,
                                              "0"
                                            )}/${date.getFullYear()}`
                                          : "" // ✅ Store as MM/YYYY
                                      )
                                    }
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
                                    onClick={() =>
                                      handleArrayChange(
                                        "education",
                                        index,
                                        "to",
                                        education.to === "Present"
                                          ? ""
                                          : "Present"
                                      )
                                    }
                                  >
                                    {education.to === "Present"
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
                              value={education.description || ""}
                              onChange={(e) =>
                                handleArrayChange(
                                  "education",
                                  index,
                                  "description",
                                  e.target.value
                                )
                              }
                              className="mt-2 w-full p-3 border rounded-md h-24 focus:ring-primarybtn focus:border-primarybtn"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <hr className="my-8 border-gray-300" />
                    {/* Skills Section */}
                    <div className="mt-6">
                      <div
                        className="flex items-center justify-between cursor-pointer"
                        onClick={() => toggleSection("skills")}
                      >
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                          <Award className="w-5 h-5" /> Skills
                          <span className="text-xs text-gray-500 font-normal">
                            (Click to expand & edit)
                          </span>
                        </h3>
                        {expandedSections.skills ? (
                          <ChevronUpIcon className="w-5 h-5 text-gray-500 transition-transform duration-300" />
                        ) : (
                          <ChevronDownIcon className="w-5 h-5 text-gray-500 transition-transform duration-300" />
                        )}
                      </div>
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                          expandedSections.skills
                            ? "max-h-[10000px] opacity-100"
                            : "max-h-0 opacity-0"
                        }`}
                      >
                        <div className="flex justify-end items-center gap-3 mt-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleGroupSkills();
                            }}
                            disabled={groupingSkills}
                            className={`flex items-center gap-2 px-3 py-1 rounded-2xl text-black font-normal transition-all duration-300 hover:bg-gray-200 text-aibuttons ${
                              groupingSkills
                                ? "opacity-50 cursor-not-allowed"
                                : ""
                            }`}
                          >
                            {groupingSkills ? (
                              <>
                                <svg
                                  className="animate-spin h-4 w-4"
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                >
                                  <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                  ></circle>
                                  <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                  ></path>
                                </svg>
                                <span className="text-sm">Grouping...</span>
                              </>
                            ) : (
                              <>
                                <SparklesIcon className="w-4 h-4" />
                                Group Skills
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAddSkill();
                            }}
                            className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                          >
                            <PlusIcon className="h-4 w-4 mr-1" />
                            Add Skill
                          </button>
                        </div>
                        <p className="text-sm text-gray-500 mt-2">
                          Highlight your top 5 skills that align with the job
                          requirements.
                        </p>
                        {/* {console.log(resumeData?.skills, "skillsdata")} */}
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
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteSkill(index);
                                  }}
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
                                  <label className="block text-sm text-gray-500 mb-1">
                                    Skill Name
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="Technical Skill : React JS, React Native, Mongo DB"
                                    value={skill.name || ""}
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

                                {/* Proficiency Slider */}
                                <div>
                                  <label className="block text-sm text-gray-500 mb-1">
                                    Proficiency Level
                                  </label>
                                  <div className="relative mt-1">
                                    <input
                                      type="range"
                                      min="1"
                                      max="5"
                                      value={skill.proficiency || 1}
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
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    <hr className="my-8 border-gray-300" />
                    {/* Custom Sections */}
                    <div className="mt-6 mb-6">
                      <div
                        className="flex items-center justify-between cursor-pointer"
                        onClick={() => toggleSection("customSections")}
                      >
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                          <Layers className="w-5 h-5" /> Custom Sections
                          <span className="text-xs text-gray-500 font-normal">
                            (Click to expand & edit)
                          </span>
                        </h3>
                        {expandedSections.customSections ? (
                          <ChevronUpIcon className="w-5 h-5 text-gray-500 transition-transform duration-300" />
                        ) : (
                          <ChevronDownIcon className="w-5 h-5 text-gray-500 transition-transform duration-300" />
                        )}
                      </div>
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                          expandedSections.customSections
                            ? "max-h-[10000px] opacity-100"
                            : "max-h-0 opacity-0"
                        }`}
                      >
                        <div className="flex justify-end mt-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAddCustomSection();
                            }}
                            className="flex items-center px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
                          >
                            <PlusIcon className="h-4 w-4 mr-1" />
                            Add Custom Section
                          </button>
                        </div>
                        {resumeData.customSections &&
                          resumeData.customSections.map((section) => (
                            <div
                              key={`custom-section-${section.id}`}
                              className="mt-4 p-4 bg-white shadow-lg border rounded-lg relative"
                            >
                              {/* Section Title */}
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

                              {/* Items List */}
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
                                                    item.startDate.split("/"); // Extract MM & YYYY
                                                  const parsedDate = new Date(
                                                    `${year}-${month}-01`
                                                  ); // Convert MM/YYYY to a valid Date object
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
                                              "startDate",
                                              date
                                                ? `${String(
                                                    date.getMonth() + 1
                                                  ).padStart(
                                                    2,
                                                    "0"
                                                  )}/${date.getFullYear()}`
                                                : "" // ✅ Store as MM/YYYY
                                            )
                                          }
                                          dateFormat="MM/yyyy" // ✅ Show only Month/Year
                                          showMonthYearPicker // ✅ Month & Year Picker Only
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
                                              ![
                                                "Present",
                                                "Till date",
                                              ].includes(item.endDate)
                                                ? (() => {
                                                    const [month, year] =
                                                      item.endDate.split("/"); // Extract MM & YYYY
                                                    const parsedDate = new Date(
                                                      `${year}-${month}-01`
                                                    ); // Convert MM/YYYY to a valid Date object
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
                                                  : "" // ✅ Store as MM/YYYY
                                              )
                                            }
                                            dateFormat="MM/yyyy" // ✅ Show only Month/Year
                                            showMonthYearPicker // ✅ Month & Year Picker Only
                                            className={`w-full px-3 py-2 border rounded-md focus:ring-primarybtn focus:border-primarybtn ${
                                              item?.endDate === "Present" ||
                                              item?.endDate === "Till date"
                                                ? "opacity-50 cursor-not-allowed"
                                                : ""
                                            }`}
                                            disabled={
                                              item?.endDate === "Present" ||
                                              item?.endDate === "Till date"
                                            } // ✅ Disable for "Present" & "Till date"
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
                                              // handleArrayChange(
                                              //   "education",
                                              //   index,
                                              //   "to",
                                              //   education.to === "Present" ? "" : "Present"
                                              // )
                                            }
                                          >
                                            {item?.endDate === "Present"
                                              ? "Undo"
                                              : "Present"}
                                          </button>
                                        </div>
                                      </div>
                                      {/* <label className="block text-sm text-gray-500 mt-3 mb-1">
                                  End date
                                </label>
                                <input
                                  type="text"
                                  placeholder="End Date (MM/YYYY)"
                                  value={item.endDate || ""}
                                  onChange={(e) =>
                                    handleItemChange(
                                      section.id,
                                      itemIndex,
                                      "endDate",
                                      e.target.value
                                    )
                                  }
                                  className="w-full px-3 py-2 border rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                /> */}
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

                              {/* Add Item Button */}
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
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Side: Resume Preview */}
                <div className="w-full sm:w-[50%] bg-gray-100 flex flex-col h-full overflow-hidden px-6">
                  {/* Instructional Header */}
                  {/* <div className="mt-4 mb-2 p-3 bg-green-50 border-l-4 border-green-500 rounded">
                    <p className="text-sm text-green-800 font-medium">
                      👁️ Live preview — see your changes in real-time
                    </p>
                  </div> */}
                  {/* Top: Header & Tabs */}
                  {/* Template Select (unchanged) */}

                  {/* Resume / Cover Letter Tabs */}
                  <div className="flex items-center justify-between mt-10 mb-4 relative">
                    {/* Center Toggle */}
                    <div className="absolute left-1/2 transform -translate-x-1/2">
                      <div className="bg-gray-200 rounded-full p-1 flex w-fit">
                        {["Resume", "Cover Letter"].map((tab) => (
                          <button
                            key={tab}
                            onClick={() => {
                              setActiveTab(tab.toLowerCase());
                              setTextInput("");
                            }}
                            className={`px-5 py-1.5 text-sm rounded-full transition-all duration-200 font-medium ${
                              activeTab === tab.toLowerCase()
                                ? "bg-white text-primarybtn shadow"
                                : "text-gray-600 hover:text-primarybtn"
                            }`}
                          >
                            {tab}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Right Side Button — only visible when resume tab is active */}

                    <div
                      className={`ml-auto ${
                        activeTab !== "resume" ? "invisible" : "visible"
                      }`}
                    >
                      <Tooltip
                        title={
                          !canSelectTemplate &&
                          "Unlock Pro: Get AI-optimized CVs, tailored cover letters, ATS tools, and more."
                        }
                        placement="top"
                        overlayInnerStyle={{
                          color: "#28A745",
                          fontWeight: 500,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (canSelectTemplate) {
                              openSelectTemplate();
                            } else {
                              navigate("/pricing");
                              // dispatch(setShowPricing(true));
                            }
                          }}
                          className={`flex items-center px-4 py-1 rounded-full ${
                            canSelectTemplate
                              ? "text-black border border-gray-600"
                              : "bg-[#28A745] text-white"
                          } hover:${canSelectTemplate ? "bg-gray-200" : ""}`}
                        >
                          {canSelectTemplate ? (
                            <>
                              <Squares2X2Icon className="w-4 h-4 text-black" />
                              <span className="text-sm ml-2">
                                Select Template
                              </span>
                            </>
                          ) : (
                            <>
                              <LockClosedIcon className="h-5 w-5 mr-2 text-white" />
                              Upgrade to Select Template
                            </>
                          )}
                        </button>
                      </Tooltip>
                    </div>
                  </div>

                  {/* Main Preview Content (Resume or Cover Letter) */}
                  <div
                    className="flex-1 overflow-y-auto overflow-x-hidden px-6 py-2 pb-32 bg-white scrollbar-hide"
                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  >
                    {activeTab === "resume" ? (
                      <>
                        <div
                          ref={templateRef}
                          dangerouslySetInnerHTML={{ __html: template }}
                        />
                      </>
                    ) : (
                      <div className="flex flex-col h-full">
                        <CoverLetter
                          selectedCV={selectedCV}
                          textInput={textInput}
                          setTextInput={setTextInput}
                          hasChanges={hasChanges}
                          setHasChanges={setHasChanges}
                          regenerateDisable={regenerateDisable}
                          setRegenerateDisable={setRegenerateDisable}
                          coverLetter={coverLetter}
                          setCoverLetter={setCoverLetter}
                          tailored_for={
                            data?.templates?.tailored_for || "standard"
                          }
                        />
                      </div>
                    )}
                  </div>

                  {/* Footer - Sticky at Bottom of Right Section Only */}
                  {activeTab === "resume" ? (
                    <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 flex justify-end items-center pr-12 gap-4 z-10 shadow-lg">
                      {/* Page Selection Toggle */}
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-600">
                          Format:
                        </span>
                        <div className="relative inline-flex bg-gradient-to-r from-gray-50 to-gray-100 rounded-full p-1 shadow-inner border border-gray-200">
                          <Tooltip
                            title="Download resume with all original content and formatting"
                            placement="top"
                          >
                            <button
                              onClick={() => setSelectedPages("default")}
                              className={`relative px-5 py-2 text-sm font-semibold rounded-full transition-all duration-300 flex items-center gap-2 ${
                                selectedPages === "default"
                                  ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md transform scale-105"
                                  : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
                              }`}
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                              </svg>
                              Long
                            </button>
                          </Tooltip>
                          <Tooltip
                            title="Compress resume to 2 pages for concise applications"
                            placement="top"
                          >
                            <button
                              onClick={() => setSelectedPages(2)}
                              className={`relative px-5 py-2 text-sm font-semibold rounded-full transition-all duration-300 flex items-center gap-2 ${
                                selectedPages === 2
                                  ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md transform scale-105"
                                  : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
                              }`}
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                                />
                              </svg>
                              Compact
                            </button>
                          </Tooltip>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleUnifiedPreview}
                        disabled={unifiedPreviewLoading}
                        className={`flex items-center px-4 py-1 text-white rounded-md mr-4 transition duration-200 ${
                          unifiedPreviewLoading
                            ? "bg-primarybtn opacity-50 cursor-not-allowed"
                            : "bg-primarybtn hover:bg-primarybtn"
                        }`}
                      >
                        <span className="text-sm flex ml-2">
                          {unifiedPreviewLoading ? (
                            <>
                              <svg
                                className="animate-spin h-6 w-6 mr-2"
                                viewBox="0 0 50 50"
                              >
                                <defs>
                                  <linearGradient
                                    id="spinner-white-gradient"
                                    x1="0%"
                                    y1="0%"
                                    x2="100%"
                                    y2="0%"
                                  >
                                    <stop offset="0%" stopColor="white" />
                                    <stop
                                      offset="100%"
                                      stopColor="white"
                                      stopOpacity="0"
                                    />
                                  </linearGradient>
                                </defs>
                                <circle
                                  cx="25"
                                  cy="25"
                                  r="20"
                                  fill="none"
                                  stroke="url(#spinner-white-gradient)"
                                  strokeWidth="5"
                                  strokeLinecap="round"
                                />
                              </svg>
                              Loading Preview ...
                            </>
                          ) : (
                            <>
                              <ArrowDownTrayIcon className="h-5 w-5 mr-2 inline-block" />
                              Preview & Download
                            </>
                          )}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSave}
                        disabled={submitDisable}
                        className="px-6 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 flex items-center"
                      >
                        {submitDisable ? (
                          <>
                            <svg
                              className="animate-spin h-6 w-6 mr-2"
                              viewBox="0 0 50 50"
                            >
                              <defs>
                                <linearGradient
                                  id="spinner-white-gradient"
                                  x1="0%"
                                  y1="0%"
                                  x2="100%"
                                  y2="0%"
                                >
                                  <stop offset="0%" stopColor="white" />
                                  <stop
                                    offset="100%"
                                    stopColor="white"
                                    stopOpacity="0"
                                  />
                                </linearGradient>
                              </defs>
                              <circle
                                cx="25"
                                cy="25"
                                r="20"
                                fill="none"
                                stroke="url(#spinner-white-gradient)"
                                strokeWidth="5"
                                strokeLinecap="round"
                              />
                            </svg>
                            Saving...
                          </>
                        ) : (
                          "Save"
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="sticky bottom-0 bg-gray-100 border-t border-gray-300 p-4 flex justify-end pr-12 z-10">
                      <div className="flex space-x-3">
                        <button
                          onClick={handleDownloadPDFCoverLetter}
                          className="px-4 py-2 bg-primarybtn text-white rounded-lg"
                        >
                          <>
                            <ArrowDownTrayIcon className="h-5 w-5 mr-2 inline-block" />
                            Download PDF
                          </>
                        </button>
                        <button
                          onClick={handleDownloadDocxCoverLetter}
                          disabled={docxDownloading}
                          className={`flex items-center px-4 py-1 rounded-md mr-4 transition duration-200 border ${
                            docxDownloading
                              ? "border-gray-300 text-gray-400 cursor-not-allowed"
                              : "border-primarybtn text-primarybtn hover:bg-primarybtn hover:text-white"
                          }`}
                        >
                          {docxDownloading ? (
                            <>
                              <svg
                                className="animate-spin h-5 w-5 mr-2"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                              >
                                <circle
                                  className="opacity-25"
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                ></circle>
                                <path
                                  className="opacity-75"
                                  fill="currentColor"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                ></path>
                              </svg>
                              Generating...
                            </>
                          ) : (
                            <>
                              <ArrowDownTrayIcon className="h-5 w-5 mr-2 inline-block" />
                              Download DOCX
                            </>
                          )}
                        </button>
                        {hasChanges && (
                          <button
                            type="button"
                            onClick={handleSaveCoverLetter}
                            disabled={submitDisable}
                            className="px-6 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 flex items-center"
                          >
                            {submitDisable ? (
                              <>
                                <svg
                                  className="animate-spin h-6 w-6 mr-2"
                                  viewBox="0 0 50 50"
                                >
                                  <defs>
                                    <linearGradient
                                      id="spinner-white-gradient"
                                      x1="0%"
                                      y1="0%"
                                      x2="100%"
                                      y2="0%"
                                    >
                                      <stop offset="0%" stopColor="white" />
                                      <stop
                                        offset="100%"
                                        stopColor="white"
                                        stopOpacity="0"
                                      />
                                    </linearGradient>
                                  </defs>
                                  <circle
                                    cx="25"
                                    cy="25"
                                    r="20"
                                    fill="none"
                                    stroke="url(#spinner-white-gradient)"
                                    strokeWidth="5"
                                    strokeLinecap="round"
                                  />
                                </svg>
                                Saving...
                              </>
                            ) : (
                              "Save"
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              /* CV Comparison View */
              <motion.div
                key="comparison-view"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className="absolute inset-0 overflow-y-auto overflow-x-hidden scrollbar-hide"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                <div className="flex flex-col sm:flex-row min-h-full">
                  {/* Left Side: Original CV */}
                  <div className="w-full sm:w-[50%] p-6 shadow-sm">
                    {/* Title for Original CV */}
                    <div className="flex items-center justify-center mb-6">
                      <h2 className="text-xl font-bold text-blue-800 flex items-center gap-2">
                        Original CV
                      </h2>
                    </div>
                    <ResumeDisplay
                      resumeData={previewApplication?.previewApplication}
                    />
                  </div>

                  {/* Right Side: Tailored CV */}
                  <div className="w-full sm:w-[50%] p-6 shadow-sm">
                    {/* Title for Tailored CV */}
                    <div className="flex items-center justify-center mb-6">
                      <h2 className="text-xl font-bold text-green-800 flex items-center gap-2">
                        {resumeData?.appliedJobTitle
                          ? "Tailored CV for " + resumeData?.appliedJobTitle
                          : "Tailored CV"}
                      </h2>
                    </div>
                    {console.log(
                      previewApplication,
                      "previewApplication?.previewApplication",
                      resumeData,
                      "resumeData"
                    )}
                    {/* <ResumeDisplay
                  resumeData={convertedResume}
                  previewApplication={previewApplication}
                  istailored={true}
                /> */}
                    <ResumeDisplay
                      resumeData={previewApplication?.previewApplication}
                      previewApplication={previewApplication}
                      istailored={true}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Modal>
      {/* </Dialog.Panel>
        </Dialog>
      </Transition.Root> */}
      {/* </Transition.Root> */}
      <SelectTemplate
        isOpen={selectTemplate}
        onClose={closeSelectTemplate}
        fetchTemplate={fetchTemplate}
        handleChange={handleChange}
        resumeData={resumeData}
      />

      {/* Unified Preview Modal */}
      <Modal
        open={showUnifiedPreview}
        onCancel={closeUnifiedPreview}
        width="90%"
        style={{ top: 20 }}
        footer={null}
        closeIcon={null}
      >
        <div className="flex flex-col" style={{ height: "95vh" }}>
          {/* Header */}
          <div className="flex flex-col pb-2 pl-4 pr-4 pt-2 border-b mb-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold text-gray-800">
                Resume Preview
              </h3>
              <button
                onClick={closeUnifiedPreview}
                className="text-gray-400 hover:text-gray-600 transition duration-200"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            <p className="text-sm text-red-600 mt-1">
              To reduce page count, refine or shorten the content in the edit
              section.
            </p>
          </div>

          {/* PDF Viewer */}
          <div className="flex-1 overflow-hidden rounded-lg border border-gray-200">
            {pdfPreviewUrl && (
              <iframe
                src={pdfPreviewUrl}
                className="w-full h-full border-0"
                title="Resume Preview"
              />
            )}
          </div>

          {/* Footer with Buttons */}
          <div className="flex justify-end items-center gap-4 pt-6 mt-4 pb-4 pr-6 border-t">
            <button
              onClick={closeUnifiedPreview}
              className="px-6 py-2.5 border-2 border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition duration-200 flex items-center gap-2"
            >
              <XMarkIcon className="h-5 w-5" />
              Close
            </button>
            <button
              onClick={handleDownloadFromPreview}
              className="px-6 py-2.5 bg-primarybtn text-white font-medium rounded-lg hover:opacity-90 transition duration-200 flex items-center gap-2"
            >
              <ArrowDownTrayIcon className="h-5 w-5" />
              Download PDF
            </button>
            <button
              disabled={docxDownloading}
              className={`flex items-center px-6 py-2.5 rounded-lg mr-4 transition duration-200 border ${
                docxDownloading
                  ? "border-gray-300 text-gray-400 cursor-not-allowed"
                  : "bg-green-600 text-white font-medium rounded-lg hover:opacity-90 transition duration-200 flex items-center gap-2"
              }`}
              onClick={handleDownloadFromDocxPreview}
              // className="px-6 py-2.5 bg-green-600 text-white font-medium rounded-lg hover:opacity-90 transition duration-200 flex items-center gap-2"
            >
              {docxDownloading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 mr-2"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <ArrowDownTrayIcon className="h-5 w-5" />
                  Download DOCX
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default ResumeDetailsModal;
