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
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import HtmlPreview from "./htmlPreview";
import { LockClosedIcon, SparklesIcon } from "@heroicons/react/24/solid";
import { setShowPricing } from "../store/slices/subscriptionSlice";
import checkPerformAction from "./checkPerformAction";
import { ArrowUpCircleIcon } from "lucide-react";
import { setPlanDetails } from "../store/slices/landingSlice";
import { getAxios } from "../../api/axiosInstance";
import {
  setInitialPopup,
  setRestrictEdit,
} from "../store/slices/applicationKitSlice";
import { Tooltip } from "antd";
import axios from "axios";
import CVAnalyzeModal from "./CVAnalyzeModal";
import { useNavigate } from "react-router-dom";

function ApplicationKitModal({ isOpen, onClose, loadingType }) {
  const {
    isLoading,
    data,
    error,
    jobData,
    initialPopup,
    restrictEdit,
    selectedApplicationKit,
    isAnalyze,
  } = useSelector((state) => state.applicationKit);
  const { showFullScreenModal, showAnalyzeScreenModal } = useSelector(
    (state) => state.resume
  );
  const { userProfileInfo } = useSelector((state) => state.auth);
  const [showPreview, setShowPreview] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [resumeData, setResumeData] = useState(null);
  const previewContainerRef = useRef(null);
  const mainPreviewContainerRef = useRef(null);
  const templateRef = useRef(null);
  const [analzingOpen, setAnalyzingOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [htmlPreview, setHtmlPreview] = useState(null);
  const [getImage, setGetImage] = useState(true);
  const [pdfDownloading, setPdfDownloading] = useState(false);

  const dispatch = useDispatch();
  const { planDetails } = useSelector((state) => state.landing);
  const { subscriptionDetails } = useSelector((state) => state.subscription);
  const navigate = useNavigate();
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

  useEffect(() => {
    // if (data?.templates!=undefined) {
    if (data?.templates != undefined) {
      let parsedData =
        typeof data.templates == "string"
          ? JSON.parse(data.templates)
          : data.templates;
      // Clone parsedData before modifying
      const skillsFormat = (data) => {
        return (
          Array.isArray(data) && data.every((item) => typeof item === "string")
        );
      };
      let modifiedData = {
        ...parsedData,
        skills:
          typeof data.templates == "string"
            ? parsedData.skills.map((skill1) => ({ skill: skill1 }))
            : skillsFormat(parsedData?.skills)
            ? parsedData?.skills?.map((s) => ({ name: s, proficiency: "1" }))
            : data.templates?.skills,
        awardsandAcknowledgements:
          parsedData.awardsandAcknowledgements?.length > 0 &&
          parsedData.awardsandAcknowledgements.map((x) => ({
            achievements: x,
          })),
        address: parsedData?.location?.address,
        experience: parsedData.experience?.map((x) => ({
          from: x.from,
          companyName: x.companyName,
          to: x.to,
          position: x.position,
          keyAchievements: x.keyAchievements,

          // typeof x.keyAchievements == "string"
          //   ? x.keyAchievements
          //   : x.keyAchievements?.join(""),
        })),
        appliedJobTitle:
          parsedData?.appliedJobTitle ||
          selectedApplicationKit?.appliedjobtitle,
      };
      setResumeData(modifiedData);
    } else {
      setResumeData(sampleData?.resumeData);
    }
  }, [data]);
  // console.log(resumeData, "resume data");

  useEffect(() => {
    // Update preview whenever resumeData changes
    // if (mainPreviewContainerRef.current && resumeData) {
    if (resumeData) {
      handleHtmlPreview();
      setTimeout(() => {
        generateImage();
      }, 1000);
    }
  }, [resumeData]);

  useEffect(() => {
    // Update popup preview when it's shown
    if (showPreview && previewContainerRef.current && resumeData) {
      handlePreview();
    }
  }, [showPreview, resumeData]);

  console.log(resumeData, "resume data");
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
        init: getInitials(resumeData?.firstName, resumeData?.lastName),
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
      console.log(
        updatedResumeData,
        "updated resume data",
        Object.keys(resumeData?.skills),
        normalizeSkills(resumeData?.skills)
      );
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

  console.log(resumeData, "resume data");
  const generateandDownloadDocx = async () => {
    try {
      // const response = await fetch("/templates/CV_Template_Basic_Modern.docx");
      // if (!response.ok) throw new Error("Failed to load DOCX template.");

      // const templateBlob = await response.blob();
      // const arrayBuffer = await templateBlob.arrayBuffer();

      // const zip = new PizZip(arrayBuffer);
      // const doc = new Docxtemplater(zip, {
      //   paragraphLoop: true,
      //   linebreaks: true,
      // });

      // // Set the dynamic data
      // doc.setData(resumeData); // use setData instead of resolveData for sync template

      // doc.render(); // compile the doc

      // const docxBlob = new Blob(
      //   [doc.getZip().generate({ type: "arraybuffer" })],
      //   {
      //     type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      //   }
      // );
      const docxBlob = await generateDocx();
      // Create download link and trigger download
      const url = URL.createObjectURL(docxBlob);
      const a = document.createElement("a");

      const firstName = resumeData?.firstName || "User";
      const lastName = resumeData?.lastName || "Resume";
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const safeFirst = firstName?.replace(/\s+/g, "_") || "User";
      const safeLast = lastName?.replace(/\s+/g, "_") || "Resume";
      const filename = `${safeFirst}_${safeLast}_Resume_${timestamp}.docx`;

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

  const handleHtmlPreview = async () => {
    // console.log(userProfileInfo, "html preview");
    setGetImage(true);
    let processedHtml = await HtmlPreview(resumeData, userProfileInfo);
    setHtmlPreview(processedHtml);
  };

  const handleMainPreview = async () => {
    try {
      handleHtmlPreview();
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

  // Loading skeleton component
  const LoadingSkeleton = () => (
    <div className="space-y-4">
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      <div className="h-4 bg-gray-200 rounded w-full"></div>
      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
      <div className="h-4 bg-gray-200 rounded w-full"></div>
      <div className="h-4 bg-gray-200 rounded w-4/5"></div>
      <br />
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      <div className="h-4 bg-gray-200 rounded w-full"></div>
      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
      <div className="h-4 bg-gray-200 rounded w-full"></div>
      <div className="h-4 bg-gray-200 rounded w-4/5"></div>
    </div>
  );

  const handleEdit = () => {
    onClose();
    dispatch(setShowFullScreenModal(true));
    dispatch(updateExtractedDetails(resumeData));
  };

  const generateImage = async () => {
    const originalNode = document.getElementById("cv-template");
    if (!originalNode) {
      // console.log("CV template not found!");
      return;
    }

    // Create clone with all child nodes
    const clone = originalNode.cloneNode(true);

    // Style clone for off-screen rendering
    Object.assign(clone.style, {
      position: "fixed",
      left: "-9999px",
      top: "0",
      overflow: "visible",
      height: "auto",
      maxHeight: "none",
      width: "800px",
      background: "#fff",
      padding: "10px",
      visibility: "visible", // Ensure clone is renderable
    });

    document.body.appendChild(clone);

    try {
      // Wait for clone to be rendered
      await new Promise((resolve) => requestAnimationFrame(resolve));

      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        scrollX: 0,
        scrollY: 0,
        windowWidth: clone.scrollWidth,
        windowHeight: clone.scrollHeight,
        logging: false, // Disable console logging
      });

      const dataUrl = canvas.toDataURL("image/png");
      setImageSrc(dataUrl);
      setGetImage(false);
      // window.open(dataUrl, "_blank");
    } catch (error) {
      console.error("Error generating image:", error);
    } finally {
      // Clean up clone immediately
      document.body.removeChild(clone);
    }
  };

  const handleDownloadImageAsPDF = () => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    if (!imageSrc) {
      console.error("No image found to download!");
      return;
    }

    const img = new Image();
    img.src = imageSrc;

    img.onload = () => {
      const imgWidth = img.width;
      const imgHeight = img.height;
      const aspectRatio = imgWidth / imgHeight;

      // Scale image to fit A4 width (210mm)
      const scaledWidth = 210; // A4 width in mm
      const scaledHeight = scaledWidth / aspectRatio;

      // Calculate number of pages needed
      const pdfPageHeight = 297; // A4 height in mm
      const pagesNeeded = Math.ceil(scaledHeight / pdfPageHeight);

      // Create a new PDF with A4 dimensions
      const pdf = new jsPDF("p", "mm", "a4");

      for (let page = 0; page < pagesNeeded; page++) {
        if (page > 0) {
          pdf.addPage(); // Add new page after the first
        }

        // Vertical position shifts image upward for each page
        const yPosition = -(page * pdfPageHeight);

        // Add image segment to the current page
        pdf.addImage(
          img,
          "JPEG",
          0, // x-coordinate (left aligned)
          yPosition,
          scaledWidth,
          scaledHeight,
          undefined,
          "FAST"
        );
      }

      // Generate the filename and save the PDF
      pdf.save(
        (data?.templates?.firstName ||
          userProfileInfo?.profile?.firstName + " ") +
          (data?.templates?.lastName ||
            userProfileInfo?.profile?.lastName ||
            "") +
          "_Resume_" +
          timestamp +
          ".pdf"
      );
    };
  };

  console.log(resumeData, "resumeData");
  const handleDownloadPdf = async () => {
    // setPdfDownloading(true);
    // try {
    //   const response = await getAxios(
    //     "pdfconversion",
    //     "post",
    //     resumeData,
    //     false,
    //     true
    //   );

    //   const blob = new Blob([response.data], { type: "application/pdf" });
    //   const url = window.URL.createObjectURL(blob);

    //   // Create dynamic filename
    //   const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    //   const safeFirst = resumeData.firstName?.replace(/\s+/g, "_") || "User";
    //   const safeLast = resumeData.lastName?.replace(/\s+/g, "_") || "Resume";
    //   let filename = `${safeFirst}_${safeLast}_Resume_${timestamp}.pdf`;

    //   // Optional: check for content-disposition header
    //   const contentDisposition = response.headers["content-disposition"];
    //   if (contentDisposition && contentDisposition.includes("filename=")) {
    //     filename = contentDisposition
    //       .split("filename=")[1]
    //       .replace(/["']/g, "")
    //       .trim();
    //   }

    //   // Trigger download
    //   const link = document.createElement("a");
    //   link.href = url;
    //   link.download = filename;
    //   document.body.appendChild(link);
    //   link.click();
    //   document.body.removeChild(link);
    //   window.URL.revokeObjectURL(url);
    // } catch (error) {
    //   console.error("Failed to download PDF:", error);
    // } finally {
    //   setPdfDownloading(false);
    // }
    setPdfDownloading(true);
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
    };
    getAxios("pdfconversion", "post", updatedResumeData, false, true) // Set `blob = true`
      .then((blobData) => {
        const url = window.URL.createObjectURL(new Blob([blobData]));
        const a = document.createElement("a");
        a.href = url;
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const safeFirst = resumeData.firstName?.replace(/\s+/g, "_") || "User";
        const safeLast = resumeData.lastName?.replace(/\s+/g, "_") || "Resume";
        let filename = `${safeFirst}_${safeLast}_Resume_${timestamp}.pdf`;
        a.download = filename; // Change filename as needed
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setPdfDownloading(false);
      })
      .catch((error) => {
        console.error("File Download Error:", error);
        setPdfDownloading(false);
      });
  };

  // const handleDownloadPdf = async () => {
  //   setPdfDownloading(true);
  //   console.log(resumeData, "resume data");
  //   try {
  //     // const response = await getAxios(
  //     //   "pdfconversion",
  //     //   "post",
  //     //   resumeData,
  //     //   false,
  //     //   true
  //     // );
  //     await axios.post(
  //       "https://n8ndev.applygenius.ai/webhook/pdfconversion",
  //       resumeData,
  //       {
  //         headers: {
  //           Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2N2U0ZWYxOGYxNTVlZDliYjYyOWE2OTEiLCJlbWFpbCI6ImRpdnZpeWExOTk5QGdtYWlsLmNvbSIsImV4cCI6MTc0NDEyMzc4OCwiaWF0IjoxNzQzNTE4OTg4fQ.ly-yI6h7HtAQ5sTPDHgI7DjR6qW0-6wAcOvoXSs114c`, // Add your token here
  //           "Content-Type": "application/json", // Optional based on API requirements
  //         },
  //         responseType: "blob",
  //       }
  //     );

  //     setPdfDownloading(false);

  //     console.log(response, "response data");
  //     const blob = new Blob([response?.data], { type: "application/pdf" });
  //     const url = window.URL.createObjectURL(blob);

  //     // ✅ Extract filename from response header
  //     const contentDisposition = response.headers["content-disposition"];
  //     const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  //     const safeFirst = resumeData.firstName?.replace(/\s+/g, "_") || "User";
  //     const safeLast = resumeData.lastName?.replace(/\s+/g, "_") || "Resume";
  //     let filename = `${safeFirst}_${safeLast}_Resume_${timestamp}.pdf`;
  //     // let filename = "resume.pdf";
  //     if (contentDisposition && contentDisposition.includes("filename=")) {
  //       filename = contentDisposition
  //         .split("filename=")[1]
  //         .replace(/["']/g, "")
  //         .trim();
  //     }

  //     // ✅ Trigger file download with correct filename
  //     const a = document.createElement("a");
  //     a.href = url;
  //     a.download = filename;
  //     document.body.appendChild(a);
  //     a.click();
  //     document.body.removeChild(a);
  //     window.URL.revokeObjectURL(url);
  //   } catch (error) {
  //     console.error("Failed to download PDF:", error);
  //   }
  // };

  // console.log(resumeData, "check resume data");
  const handlePreviewInNewTab = () => {
    if (!imageSrc) {
      console.error("No image available for preview!");
      return;
    }

    // Step 1: Open a new blank tab first
    const newTab = window.open("", "_blank");
    if (!newTab) {
      alert("Popup blocked! Please allow pop-ups for this site.");
      return;
    }

    // Step 2: Show a skeleton loader while the image is loading
    newTab.document.write(`
      <html>
        <head>
          <title>Loading Resume Preview...</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              background-color: #f5f5f5;
              margin: 0;
            }
            .skeleton-container {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              background: white;
              padding: 20px;
              border-radius: 10px;
              box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.2);
              width: 60vw;
              height: 80vh;
            }
            .skeleton {
              background: linear-gradient(90deg, #ececec 25%, #f8f8f8 50%, #ececec 75%);
              background-size: 200% 100%;
              animation: skeleton-loading 1.5s infinite;
              border-radius: 5px;
            }
            @keyframes skeleton-loading {
              0% {
                background-position: 100% 0;
              }
              100% {
                background-position: -100% 0;
              }
            }
            .skeleton-title {
              width: 50%;
              height: 20px;
              margin-bottom: 10px;
            }
            .skeleton-line {
              width: 80%;
              height: 15px;
              margin-bottom: 10px;
            }
            .skeleton-image {
              width: 100%;
              height: 500px;
              border-radius: 8px;
            }
          </style>
        </head>
        <body>
          <div class="skeleton-container">
            <div class="skeleton skeleton-title"></div>
            <div class="skeleton skeleton-line"></div>
            <div class="skeleton skeleton-line"></div>
            <div class="skeleton skeleton-image"></div>
          </div>
        </body>
      </html>
    `);

    // Step 3: Replace skeleton with actual image after a delay
    setTimeout(() => {
      newTab.document.open();
      newTab.document.write(`
        <html>
          <head>
            <title>${resumeData?.firstName + " " + resumeData?.lastName}</title>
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
              <img src="${imageSrc}" alt="Resume Preview">
            </div>
          </body>
        </html>
      `);
      newTab.document.close();
    }, 1500); // Short delay to simulate loading effect
  };

  // console.log(planDetails, subscriptionDetails, "check 534");
  const candownload = checkPerformAction(
    planDetails,
    subscriptionDetails,
    "download",
    jobData?.length || 0
  );
  const canedit = checkPerformAction(
    planDetails,
    subscriptionDetails,
    "edit",
    jobData?.length || 0,
    restrictEdit
  );
  // console.log(restrictEdit, "restrict edit", jobData, "job data");
  const handleClose = () => {
    onClose();
    dispatch(setInitialPopup(false));
    dispatch(setRestrictEdit(false));
  };

  return (
    // <>
    //   <Transition.Root show={isOpen} as={Fragment}>
    //     <Dialog as="div" className="relative z-50" onClose={() => {}}>
    //       <Transition.Child
    //         as={Fragment}
    //         enter="ease-out duration-300"
    //         enterFrom="opacity-0"
    //         enterTo="opacity-100"
    //         leave="ease-in duration-200"
    //         leaveFrom="opacity-100"
    //         leaveTo="opacity-0"
    //       >
    //         <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
    //       </Transition.Child>

    //       <div className="fixed inset-0 z-10 overflow-y-auto">
    //         <Transition.Child
    //           as={Fragment}
    //           enter="transform transition ease-out duration-300"
    //           enterFrom="translate-y-4 opacity-0"
    //           enterTo="translate-y-0 opacity-100"
    //           leave="transform transition ease-in duration-200"
    //           leaveFrom="translate-y-0 opacity-100"
    //           leaveTo="translate-y-4 opacity-0"
    //         >
    //           <Dialog.Panel className="fixed inset-0 w-full h-full bg-white">
    //             {/* Header */}
    //             <div className="sticky top-0 z-10 bg-white border-b border-gray-200">
    //               <div className="flex items-center justify-between px-6 py-4">
    //                 <Dialog.Title
    //                   as="h2"
    //                   className="text-2xl font-semibold text-gray-900"
    //                 >
    //                   Application Kit
    //                 </Dialog.Title>
    //                 <button
    //                   type="button"
    //                   onClick={onClose}
    //                   className="rounded-md p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
    //                 >
    //                   <span className="sr-only">Close</span>
    //                   <XMarkIcon className="h-6 w-6" aria-hidden="true" />
    //                 </button>
    //               </div>
    //             </div>

    //             {/* Content */}
    //             <div className="h-[calc(100vh-73px)] overflow-y-auto">
    //               <div className="max-w-[1920px] mx-auto px-6 py-8">
    //                 {/* <div className="grid grid-cols-1 lg:grid-cols-10 gap-8"> */}
    //                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
    //                   {/* Cover Letter - 40% width */}
    //                   <div className="relative bg-white rounded-xl border border-gray-200 shadow-lg p-6 overflow-hidde">
    //                     <h4 className="text-xl font-semibold mb-4 text-gray-900">
    //                       Job-specific cover letter
    //                     </h4>
    //                     {isLoading ? <LoadingSkeleton /> : <CoverLetter />}
    //                   </div>

    //                   {/* Job-Specific Resume - 60% width */}
    //                   <div className="relative bg-white rounded-xl border border-gray-200 shadow-lg p-6 overflow-hidden">
    //                     <h2 className="text-xl font-semibold mb-4 text-black">
    //                       Job-Specific Resume
    //                     </h2>
    //                     {isLoading ? (
    //                       <LoadingSkeleton />
    //                     ) : (
    //                       <div>
    //                         {/* <div
    //                           ref={templateRef}
    //                           dangerouslySetInnerHTML={{ __html: htmlPreview }}
    //                           style={{
    //                             width: "100%",
    //                             maxHeight: "600px", // Keeps a controlled height
    //                             overflow: "auto", // Keeps scrolling intact without losing content
    //                             padding: "20px",
    //                             background: "#fff",
    //                           }}
    //                         ></div> */}
    //                         <div
    //                           id="cv-template"
    //                           dangerouslySetInnerHTML={{ __html: htmlPreview }}
    //                           style={{
    //                             position: "absolute",
    //                             left: "-9999px",
    //                             top: "0",
    //                             width: "800px",
    //                             overflow: "auto",
    //                             visibility: "hidden", // Extra protection
    //                           }}
    //                         />
    //                         {/* <button onClick={generateImage}>
    //                           Preview as Image
    //                         </button> */}
    //                         {!getImage && imageSrc ? (
    //                           <div
    //                             style={{
    //                               width: "100%",
    //                               aspectRatio: "400/620",
    //                               paddingLeft: "20px",
    //                               paddingRight: "20px",
    //                               paddingTop: "10px",
    //                             }}
    //                           >
    //                             <img
    //                               src={imageSrc}
    //                               alt="Generated CV Preview"
    //                               className="w-full h-full cursor-pointer hover:scale-105 transition rounded-md border shadow-xl"
    //                             />
    //                           </div>
    //                         ) : (
    //                           <LoadingSkeleton />
    //                         )}
    //                         <div className="space-y-3 mt-5">
    //                           <button
    //                             // onClick={handleDownloadDocx}
    //                             onClick={handleDownloadDocx}
    //                             className="w-full flex items-center justify-center px-4 py-2 rounded-full border border-gray-300 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 transition"
    //                           >
    //                             <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
    //                             Download DOCX
    //                           </button>
    //                           <button
    //                             onClick={handleEdit}
    //                             className="w-full flex items-center justify-center px-4 py-2 rounded-full text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-600 transition duration-200"
    //                           >
    //                             <PencilIcon className="h-5 w-5 mr-2" />
    //                             Edit
    //                           </button>
    //                         </div>
    //                       </div>
    //                       // <ResumePreview resumeData={resumeData} />
    //                     )}
    //                   </div>
    //                   {/* Follow-up Email Card - Locked */}
    //                   <div className="relative bg-white rounded-xl border border-gray-200 shadow-lg p-6 overflow-hidde">
    //                     <h4 className="text-xl font-semibold mb-4 text-gray-900">
    //                       Job-specific followup email
    //                     </h4>
    //                     {isLoading ? (
    //                       <LoadingSkeleton />
    //                     ) : (
    //                       <div className="prose prose-sm overflow-y-auto mb-4 text-gray-700">
    //                         {/* {console.log(
    //                           data?.followUp?.[0]?.subject,
    //                           "check followup"
    //                         )} */}
    //                         {/* {data?.followUp?.map((paragraph, index) => ( */}
    //                         <p
    //                           // key={index}
    //                           dangerouslySetInnerHTML={{
    //                             __html: data?.followUp?.[0]?.subject,
    //                           }}
    //                           className="mb-3"
    //                         />
    //                         {/* ))} */}
    //                         {data?.followUp?.[0]?.body?.map(
    //                           (paragraph, index) => (
    //                             <p
    //                               key={index}
    //                               dangerouslySetInnerHTML={{
    //                                 __html: paragraph,
    //                               }}
    //                               className="mb-3"
    //                             />
    //                           )
    //                         )}
    //                       </div>
    //                     )}
    //                   </div>
    //                 </div>
    //               </div>
    //             </div>
    //           </Dialog.Panel>
    //         </Transition.Child>
    //       </div>
    //     </Dialog>
    //   </Transition.Root>
    //   <Transition.Root show={isLoading} as={Fragment} onClose={() => {}}>
    //     <Dialog
    //       as="div"
    //       className="relative z-50"
    //       // onClose={() => setAnalyzingOpen(false)}
    //     >
    //       <Transition.Child
    //         as={Fragment}
    //         enter="ease-out duration-300"
    //         enterFrom="opacity-0"
    //         enterTo="opacity-100"
    //         leave="ease-in duration-200"
    //         leaveFrom="opacity-100"
    //         leaveTo="opacity-0"
    //       >
    //         <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
    //       </Transition.Child>

    //       <div className="fixed inset-0 z-10 overflow-y-auto flex items-center justify-center">
    //         <Transition.Child
    //           as={Fragment}
    //           enter="ease-out duration-300"
    //           enterFrom="opacity-0 scale-95"
    //           enterTo="opacity-100 scale-100"
    //           leave="ease-in duration-200"
    //           leaveFrom="opacity-100 scale-100"
    //           leaveTo="opacity-0 scale-95"
    //         >
    //           <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-6 py-5 text-center shadow-xl transition-all sm:w-full sm:max-w-md">
    //             <div className="flex flex-col items-center">
    //               <div className="animate-spin h-10 w-10 border-t-4 border-gray-500 border-solid rounded-full mb-4"></div>
    //               <h3 className="text-xl font-semibold text-gray-900">
    //                 Analyzing Resume
    //               </h3>
    //               <p className="mt-2 text-gray-500 text-sm">
    //                 We are analyzing your resume. This will help generate
    //                 tailored resumes for each job application.
    //               </p>
    //             </div>
    //           </Dialog.Panel>
    //         </Transition.Child>
    //       </div>
    //     </Dialog>
    //   </Transition.Root>
    //   {/* Resume Edit Modal */}
    //   <Transition.Root show={editMode} as={Fragment}>
    //     <Dialog
    //       as="div"
    //       className="relative z-50"
    //       onClose={() => setEditMode(false)}
    //     >
    //       <Transition.Child
    //         as={Fragment}
    //         enter="ease-out duration-300"
    //         enterFrom="opacity-0"
    //         enterTo="opacity-100"
    //         leave="ease-in duration-200"
    //         leaveFrom="opacity-100"
    //         leaveTo="opacity-0"
    //       >
    //         <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
    //       </Transition.Child>

    //       <div className="fixed inset-0 z-10 overflow-y-auto">
    //         <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
    //           <Transition.Child
    //             as={Fragment}
    //             enter="ease-out duration-300"
    //             enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
    //             enterTo="opacity-100 translate-y-0 sm:scale-100"
    //             leave="ease-in duration-200"
    //             leaveFrom="opacity-100 translate-y-0 sm:scale-100"
    //             leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
    //           >
    //             <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-4xl sm:p-6">
    //               <div className="absolute right-0 top-0 hidden pr-4 pt-4 sm:block">
    //                 <button
    //                   type="button"
    //                   className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none"
    //                   onClick={() => setEditMode(false)}
    //                 >
    //                   <span className="sr-only">Close</span>
    //                   <XMarkIcon className="h-6 w-6" aria-hidden="true" />
    //                 </button>
    //               </div>
    //               <div className="sm:flex sm:items-start">
    //                 <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
    //                   <Dialog.Title
    //                     as="h3"
    //                     className="text-xl font-semibold leading-6 text-gray-900 mb-4"
    //                   >
    //                     Edit Resume
    //                   </Dialog.Title>
    //                   <div className="mt-2">
    //                     <ResumeEditForm
    //                       initialData={resumeData || sampleData.resumeData}
    //                       onSave={handleSaveResume}
    //                       onCancel={() => setEditMode(false)}
    //                     />
    //                   </div>
    //                 </div>
    //               </div>
    //             </Dialog.Panel>
    //           </Transition.Child>
    //         </div>
    //       </div>
    //     </Dialog>
    //   </Transition.Root>

    //   {/* Popup Preview */}
    //   <Transition.Root show={showPreview} as={Fragment}>
    //     <Dialog
    //       as="div"
    //       className="relative z-50"
    //       onClose={() => setShowPreview(false)}
    //     >
    //       <div className="fixed inset-0 flex items-center justify-center">
    //         <div className="fixed inset-0 bg-black bg-opacity-50" />
    //         <div className="relative bg-white w-full h-full max-w-5xl mx-auto overflow-hidden flex flex-col">
    //           <div className="flex justify-between items-center p-4 border-b">
    //             <h2 className="text-xl font-semibold text-gray-900">
    //               Resume Preview
    //             </h2>
    //             <button
    //               onClick={() => setShowPreview(false)}
    //               className="text-gray-500 hover:text-gray-700"
    //             >
    //               <XMarkIcon className="h-6 w-6" />
    //             </button>
    //           </div>
    //           <div className="flex-1 overflow-y-auto bg-white p-6">
    //             <div className="docx-preview-container">
    //               <div ref={previewContainerRef} className="docx-preview" />
    //             </div>
    //           </div>
    //           <div className="p-4 border-t bg-white flex justify-end space-x-4">
    //             <button
    //               onClick={handleDownloadDocx}
    //               className="flex items-center px-4 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
    //             >
    //               <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
    //               Download DOCX
    //             </button>
    //             <button
    //               onClick={handleDownloadPdf}
    //               className="flex items-center px-4 py-2 text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
    //             >
    //               <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
    //               Download PDF
    //             </button>
    //           </div>
    //         </div>
    //       </div>
    //     </Dialog>
    //   </Transition.Root>
    //   {showFullScreenModal && <ResumeDetailsModal onClose={onClose} />}
    // </>
    <>
      <Transition.Root show={isOpen || initialPopup} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={handleClose}>
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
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
                      Finalize Your Job Application
                    </Dialog.Title>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="rounded-md p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primarybtn"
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
                    <div className="grid grid-cols-1 md:grid-cols-10 gap-6 mt-6">
                      {/* Cover Letter - 30% width */}
                      <div className="relative bg-white rounded-xl border border-gray-200 shadow-lg p-6 overflow-hidden col-span-4">
                        <h4 className="text-xl font-semibold mb-4 text-gray-900">
                          Job-specific cover letter
                        </h4>
                        {isLoading ? <LoadingSkeleton /> : <CoverLetter />}
                      </div>

                      {/* Job-Specific Resume - 70% width */}
                      <div className="relative bg-white rounded-xl border border-gray-200 shadow-lg p-6 overflow-hidden col-span-6">
                        <h2 className="text-xl font-semibold mb-4 text-black">
                          Job-Specific Resume
                        </h2>
                        {isLoading ? (
                          <LoadingSkeleton />
                        ) : (
                          <div>
                            <div
                              id="cv-template"
                              dangerouslySetInnerHTML={{ __html: htmlPreview }}
                              style={{
                                position: "absolute",
                                left: "-9999px",
                                top: "0",
                                width: "800px",
                                overflow: "auto",
                                visibility: "hidden",
                              }}
                            />
                            {!getImage && imageSrc ? (
                              <div
                                style={{
                                  // width: "100%",
                                  // aspectRatio: "400/620",
                                  height: "70%",
                                  paddingLeft: "20px",
                                  paddingRight: "20px",
                                  paddingTop: "10px",
                                  display: "flex", // ✅ Uses flexbox for centering
                                  justifyContent: "center", // ✅ Centers horizontally
                                  alignItems: "center", // ✅ Centers vertically
                                }}
                              >
                                <img
                                  style={{
                                    width: "80%",
                                  }}
                                  src={imageSrc}
                                  alt="Generated CV Preview"
                                  className="cursor-pointer rounded-md border shadow-xl"
                                />
                              </div>
                            ) : (
                              <LoadingSkeleton />
                            )}
                            <div className="space-y-3 mt-5">
                              <button
                                onClick={handlePreviewInNewTab}
                                className="w-full flex items-center justify-center px-4 py-2 rounded-full border border-gray-500 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 transition"
                              >
                                <EyeIcon className="h-5 w-5 mr-2" />
                                Preview Resume
                              </button>

                              <button
                                disabled={pdfDownloading}
                                // onClick={openImageInNewTab}
                                onClick={() => {
                                  handleDownloadPdf();
                                }}
                                className={`w-full flex items-center justify-center px-4 py-2 rounded-full text-sm font-semibold text-white transition duration-200
                                  ${
                                    pdfDownloading
                                      ? "bg-primarybtn opacity-50 cursor-not-allowed"
                                      : "bg-primarybtn hover:bg-primarybtn"
                                  }
                                `}
                              >
                                <>
                                  {pdfDownloading ? (
                                    "Downloading PDF ..."
                                  ) : (
                                    <>
                                      <ArrowDownTrayIcon className="h-5 w-5 mr-2 inline-block" />
                                      Download PDF
                                    </>
                                  )}
                                </>
                              </button>
                              <button
                                onClick={() => {
                                  generateandDownloadDocx();
                                }}
                                className={`w-full flex items-center justify-center px-4 py-2 rounded-full text-sm font-semibold text-white transition duration-200
                                  bg-primarybtn hover:bg-primarybtn
                                `}
                              >
                                <>
                                  <ArrowDownTrayIcon className="h-5 w-5 mr-2 inline-block" />
                                  Download DOCX
                                </>
                              </button>
                              {canedit && (
                                <button
                                  onClick={() => {
                                    handleEdit();
                                  }}
                                  className={`w-full flex items-center justify-center px-4 py-2 rounded-full  text-sm font-medium 
                                
                                     "bg-white hover:bg-gray-100 text-gray-700 border border-gray-500"
                                      
                                
                                  transition`}
                                >
                                  <>
                                    <PencilIcon className="h-5 w-5 mr-2" />
                                    Edit Application
                                  </>
                                </button>
                              )}

                              {!canedit && (
                                <Tooltip
                                  style={{
                                    backgroundColor: "#fff",
                                    color: "#28A745",
                                    fontWeight: 500,
                                    borderRadius: "8px",
                                  }}
                                  title="Unlock Pro: Get AI-optimized CVs, tailored cover letters, ATS tools, career coaching, priority support, and exclusive job-hunting bonuses."
                                  placement="top"
                                >
                                  <button
                                    className="w-full flex items-center justify-center px-4 py-2 rounded-full  text-sm font-medium bg-[#28A745] hover:bg-[#28A745] text-white"
                                    onClick={() => {
                                      // dispatch(setShowPricing(true));
                                      navigate("/pricing");
                                    }}
                                  >
                                    <>
                                      <LockClosedIcon className="h-5 w-5 mr-2 text-white" />
                                      Upgrade
                                    </>
                                  </button>
                                </Tooltip>
                              )}
                              {/* <button
                                onClick={handleDownloadDocx}
                               className="w-full flex items-center justify-center px-4 py-2 rounded-full border border-gray-300 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 transition"
                              >
                                <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                                Download DOCX
                              </button> */}
                            </div>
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
              <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-6 py-8 text-center shadow-xl transition-all sm:w-full sm:max-w-md sm:min-h-[250px] sm:max-h-[500px]">
                <div className="flex flex-col items-center">
                  <div className="relative flex items-center justify-center mb-4">
                    <SparklesIcon className="w-10 h-10 text-primarybtn animate-blink" />
                  </div>

                  <h3 className="text-xl font-semibold pb-4 text-black">
                    {isAnalyze
                      ? "Our AI is Analyzing your Resume"
                      : loadingType == "view"
                      ? "Fetching Your Application..."
                      : "Our Resume Expert AI is at work…"}
                  </h3>
                  {isAnalyze ? (
                    <p className="mt-2 text-gray-500 text-sm">
                      Our AI is evaluating your ATS score, identifying missing
                      keywords, and generating personalized suggestions to
                      improve your CV.
                    </p>
                  ) : loadingType == "view" ? (
                    <p className="mt-2 text-gray-500 text-sm">
                      Our AI is retrieving and optimizing your tailored CV.{" "}
                      <br />
                      Hang tight, this takes about <b>30 seconds!</b>
                    </p>
                  ) : (
                    <p className="mt-2 text-gray-500 text-sm">
                      Our AI is crafting the perfect job application for you.{" "}
                      <br />
                      Hang tight, this takes about <b>30 seconds!</b>
                    </p>
                  )}
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
      {/* Include ResumeDetailsModal */}
      {showFullScreenModal && <ResumeDetailsModal onClose={handleClose} />}
      {showAnalyzeScreenModal && <CVAnalyzeModal onClose={handleClose} />}
    </>
  );
}

export default ApplicationKitModal;
