import React, { useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ArrowRightIcon,
  FileIcon,
  LinkedinIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  setData,
  setError,
  setInitialPopup,
  setIsAnalyze,
  setJobData,
  setJobError,
  setJobIsLoading,
  setJobLoading,
  setLoading,
} from "../store/slices/applicationKitSlice";
import { getAxios } from "../../api/axiosInstance";
import ApplicationKitModal from "../components/ApplicationKitModal";
import Cookies from "js-cookie";
import { message } from "antd";
import { setUserProfileInfo } from "../store/slices/authSlice";
import {
  setAnalyzedData,
  setInitCvFileType,
  setInitextractedCVText,
  setInitFile,
  setInitResumeType,
  setShowAnalyzeScreenModal,
} from "../store/slices/resumeSlice";
import { setSubscriptionDetails } from "../store/slices/subscriptionSlice";
import { DocumentArrowUpIcon, XMarkIcon } from "@heroicons/react/24/outline";
import * as Mammoth from "mammoth";
import ToneSlider from "../components/ToneSlider";

function CreateApplicationKit({
  isModal = false,
  onComplete = null,
  originalFile,
  setOriginalFile,
  userInfo,
  setUserInfo,
  linkedinUrl,
  setLinkedinUrl,
}) {
  const [jobDescription, setJobDescription] = useState("");
  const [jdFileType, setJdFileType] = useState("");
  const [selectedJdFile, setSelectedJdFile] = useState("");
  const [jobDescriptionType, setJobDescriptionType] = useState("text");
  const [showApplicationKit, setShowApplicationKit] = useState(false);
  const [isDraggingCV, setIsDraggingCV] = useState(false);
  const [isDraggingJD, setIsDraggingJD] = useState(false);
  const [tone, setTone] = useState(2);
  const [toneDetails, setToneDetails] = useState({
    label: "Neutral",
    description:
      "Professional but not stiff — versatile tone that works well for most industries.",
  });
  const jdFileRef = useRef(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { initCvFileType, initextractedCVText, initFile, initResumeType } =
    useSelector((state) => state.resume);
  const userid = Cookies.get("userid");
  const { userProfileInfo } = useSelector((state) => state.auth);
  console.log(userProfileInfo, "check application kit");
  // This would typically come from the previous screen or context
  const resumeData = initFile || {
    name: "John Doe",
    title: "Software Engineer",
    fileName: "john_doe_resume.pdf",
  };
  // console.log(initFile?.name, "check init file");
  const handleClose = () => {
    navigate(-1); // Go back to previous page
  };

  const handleApplicationKitClose = () => {
    setShowApplicationKit(false);
    // dispatch(setShowModal(false));
    // handleRefresh();
  };

  const handleJobDescriptionType = (type) => {
    if (type != jobDescriptionType) {
      setJobDescriptionType(type);
      setJobDescription("");
      // setJdExtractedText("");
      setSelectedJdFile(null);
    }
  };

  const refreshJob = () => {
    dispatch(setJobData([])); // Clear previous data before new request
    dispatch(setJobLoading(true)); // Set loading true
    let data = JSON.stringify({
      userid: userid,
    });
    setTone(2);
    setToneDetails({
      label: "Neutral",
      description:
        "Professional but not stiff — versatile tone that works well for most industries.",
    });
    // Call API with GET method using query parameters
    getAxios("get-appkit", "post", data, false)
      .then((res) => {
        if (res?.length > 0 && Object.keys(res[0]).length > 0) {
          const reversedRes = [...res].reverse(); // ✅ make a shallow copy and reverse
          dispatch(setJobData(reversedRes)); // ✅ dispatch reversed data
          dispatch(setJobLoading(false));
        } else {
          dispatch(setJobLoading(false));
          // dispatch(setJobError(e?.message || "Something went wrong"));
        }
      })
      .catch((e) => {
        dispatch(setJobLoading(false));
        dispatch(setJobError(e?.message || "Something went wrong"));
        message.error("Error on getting application kit data");
      });
  };

  console.log(originalFile, "original file");
  // const handleGenerate = async () => {
  //   // if (!jobDescription.trim()) {
  //   //   message.warning("Please enter a job description");
  //   //   return;
  //   // }

  //   setShowApplicationKit(true);
  //   dispatch(setLoading(true));

  //   try {
  //     // Create form data for API request

  //     const checkResumeType =
  //       initResumeType == "resume" && initCvFileType == "pdf" ? "file" : "text";
  //     const checkJDType =
  //       jobDescriptionType == "upload" && jdFileType == "pdf" ? "file" : "text";
  //     const type =
  //       checkResumeType == "text" && checkJDType == "text"
  //         ? 1
  //         : checkResumeType == "file" && checkJDType == "text"
  //         ? 2
  //         : checkResumeType == "file" && checkJDType == "file"
  //         ? 3
  //         : 4;
  //     const formData = new FormData();
  //     formData.append(
  //       "jobDescription",
  //       checkJDType == "file" ? selectedJdFile : jobDescription
  //     );
  //     if (initResumeType == "resume") {
  //       formData.append(
  //         "cv",
  //         checkResumeType == "file"
  //           ? originalFile
  //           : // : initResumeType == 'linkedin'
  //             // ? linkedinURL
  //             initextractedCVText
  //       );
  //       formData.append("type", type);
  //     } else if (initResumeType == "linkedin") {
  //       formData.append("linkedinurl", linkedinUrl);
  //       formData.append("type", checkJDType == "file" ? 2 : 1);
  //     }
  //     formData.append("userid", userid);
  //     formData.append("tone", toneDetails?.label);
  //     const url = initResumeType == "linkedin" ? "cv-engine-li" : "Cvengine-V2";
  //     getAxios(url, "post", formData, true)
  //       .then((res) => {
  //         // setLoading(false);
  //         dispatch(setInitialPopup(true));
  //         getAxios("getprfile-v2", "post", { userid: userid }, false)
  //           .then((res) => {
  //             dispatch(setUserProfileInfo(res?.[0]?.Personal_info));
  //           })
  //           .catch((e) => {
  //             console.log(e);
  //           });
  //         setOriginalFile("");
  //         dispatch(setInitFile({}));
  //         // setUploadMethod("resume");
  //         dispatch(setInitResumeType(""));
  //         dispatch(setInitCvFileType(""));
  //         dispatch(setInitextractedCVText(""));
  //         setJobDescription("");
  //         setInitextractedCVText("");
  //         setJobDescriptionType("text");
  //         setSelectedJdFile(null);

  //         // dispatch(setUserProfileInfo(userInfo));
  //         dispatch(
  //           setData({
  //             coverLetter: res?.[0]?.coverLetter,
  //             templates: res?.[0],
  //             application_kit_id: res?.[0]?.Application_id,
  //             followUp: res?.[0]?.followUp,
  //           })
  //         );
  //         // handleRefresh();
  //         refreshJob();
  //         getAxios("sub_user_details", "post", { userId: userid }, false)
  //           .then((res) => {
  //             dispatch(setSubscriptionDetails(res?.[0]));
  //           })
  //           .catch(console.log);
  //         onComplete();
  //       })
  //       .catch((e) => {
  //         setLoading(false);
  //         console.error("Generation error:", e);
  //         dispatch(setError(e.message));
  //         message.error("Error on generating tailored cv");
  //       });
  //     // Create a serializable version of the file data

  //     // const response = await api.post("cv-store", formData, {
  //     //   headers: { "Content-Type": "multipart/form-data" },
  //     // });
  //     // console.log(response?.data?.[0]?.message?.coverletter, "check response");
  //     // console.log(response?.data?.[0]?.message?.tailoredcv, "cover letter");
  //     // // console.log(
  //     // //   JSON.parse(response.data.message?.tailoredcv),
  //     // //   "tailored data"
  //     // // );
  //     // // Store only serializable data
  //     // dispatch(
  //     //   setData({
  //     //     coverLetter: response?.data?.[0]?.message?.coverletter,
  //     //     templates: response?.data?.[0]?.message?.tailoredcv,
  //     //     // followupEmail: response.data.followupEmail,
  //     //     fileInfo: fileData, // Store file metadata instead of the File object
  //     //   })
  //     // );
  //   } catch (err) {
  //     console.error("Generation error:", err);
  //     dispatch(setError(err.message));
  //     // dispatch(setData(null));
  //   }
  // };

  // const handleGenerate = () => {
  //   if (!jobDescription.trim()) {
  //     alert("Please enter a job description");
  //     return;
  //   }

  //   if (isModal && onComplete) {
  //     onComplete();
  //   } else {
  //     // Navigate to the Applications page with the job description and resume data
  //     navigate("/applications", {
  //       state: {
  //         jobDescription,
  //         resumeData,
  //       },
  //     });
  //   }
  // };

  const handleAnalyze = async () => {
    // if (!jobDescription.trim()) {
    //   message.warning("Please enter a job description");
    //   return;
    // }

    // setShowApplicationKit(true);
    dispatch(setLoading(true));
    dispatch(setIsAnalyze(true));

    try {
      // Create form data for API request

      const checkResumeType =
        initResumeType == "resume" && initCvFileType == "pdf" ? "file" : "text";
      const checkJDType =
        jobDescriptionType == "upload" && jdFileType == "pdf" ? "file" : "text";
      const type =
        checkResumeType == "text" && checkJDType == "text"
          ? 1
          : checkResumeType == "file" && checkJDType == "text"
          ? 2
          : checkResumeType == "file" && checkJDType == "file"
          ? 3
          : 4;
      const formData = new FormData();
      formData.append(
        "jobDescription",
        checkJDType == "file" ? selectedJdFile : jobDescription
      );
      if (initResumeType == "resume") {
        formData.append(
          "cv",
          checkResumeType == "file"
            ? originalFile
            : // : initResumeType == 'linkedin'
              // ? linkedinURL
              initextractedCVText
        );
        formData.append("type", type);
      } else if (initResumeType == "linkedin") {
        formData.append("linkedinurl", linkedinUrl);
        formData.append("type", checkJDType == "file" ? 2 : 1);
      }
      formData.append("userid", userid);
      formData.append("tone", toneDetails?.label);
      // const url = initResumeType == "linkedin" ? "cv-engine-li" : "Cvengine-V2";
      const url = initResumeType == "linkedin" ? "analyze-li" : "analyze";

      getAxios(url, "post", formData, true)
        .then((res) => {
          setLoading(false);
          dispatch(setShowAnalyzeScreenModal(true));
          dispatch(setIsAnalyze(false));
          // dispatch(setInitialPopup(true));
          getAxios("getprfile-v2", "post", { userid: userid }, false)
            .then((res) => {
              dispatch(setUserProfileInfo(res?.[0]?.Personal_info));
            })
            .catch((e) => {
              console.log(e);
            });
          setOriginalFile("");
          dispatch(setInitFile({}));
          dispatch(setAnalyzedData(res?.[0]));
          // dispatch(
          //   setAnalyzedData({
          //     _id: "681484a1bdb537082ce764eb",
          //     userId: "6801079ecd6ec8655ab8a1c4",
          //     Jd_data: {
          //       jobtitle: "Frontend Web Developer - React/Node.js",
          //       required_experience:
          //         "4+ years of experience in development in web technology or framework with Javascript or Typescript and experience in React and Node js with Typescript.",
          //       essential_hard_skills: [
          //         "Proficiency in React, Redux, Saga, emotion or styled components, and related libraries",
          //         "Strong in HTML, CSS and libraries like bootstrap or tailwind",
          //         "Experience with unit testing frameworks like Jest, Enzyme, or React Testing Library",
          //         "Familiarity with Agile development methodologies and related tools such as JIRA and Git",
          //       ],
          //       industry_knowledge:
          //         "Frontend development using Typescript, React, NodeJS, and Cloud (AWS)",
          //       job_winning_attributes: [
          //         "Excellent problem-solving skills",
          //         "Strong communication skills",
          //         "Ability to work collaboratively in a team environment",
          //       ],
          //       expected_seniority: "Mid to Senior level",
          //       hiring_manager_expectations:
          //         "Candidates with strong experience in frontend web development using React and Node.js, proficiency in essential frontend technologies, strong problem-solving skills, and ability to communicate and collaborate effectively in a team.",
          //       standout_factors:
          //         "Experience with front-end development using Typescript with React and familiarity with Cloud services like AWS",
          //       responsibility: [
          //         "Design, develop, test, and maintain high-quality web UI",
          //         "Collaborate with project managers, business analysts, and other developers to understand project requirements and develop software solutions",
          //         "Write clean, well-documented, and efficient code following industry best practices",
          //         "Debug and troubleshoot software issues, implement fixes, and maintain unit tests and integration tests",
          //         "Participate in code reviews and provide constructive feedback to other developers",
          //       ],
          //       industry: "Technology",
          //       senioritylevel: "Mid to Senior",
          //     },
          //     Cv_data: {
          //       firstName: "DIVVIYA",
          //       lastName: "C",
          //       email: "divviya1999@gmail.com",
          //       phoneNumber: "7339446790",
          //       linkedinProfile: "",
          //       location: {
          //         address:
          //           "Plot No-1, Ambaal Colony, R.M.S Colony Extension, Karumandapam",
          //         city: "Trichy",
          //         country: "",
          //         postcode: "1",
          //       },
          //       blog: "",
          //       portfolio: "",
          //       currentPosition: "Software Engineer",
          //       summary:
          //         "Forward-thinking Software Engineer with background working productively in dynamic environments. Fluent in React Js, MongoDB, NodeJS, ExpressJS (MERN) and React Native programming languages used to develop software within IT. Proud team player focused on achieving project objectives with speed and accuracy",
          //       skills: [
          //         "React Native",
          //         "React",
          //         "Mongo DB",
          //         "HTML",
          //         "CSS",
          //         "Express",
          //         "Node",
          //       ],
          //       education: [
          //         {
          //           degree: "Bachelor Of IT",
          //           institution:
          //             "Saranathan College Of Engineering (Anna University)",
          //           from: "2016",
          //           to: "2020",
          //           city: "",
          //           region: "",
          //           description: "",
          //         },
          //       ],
          //       certifications: [],
          //       projects: [],
          //       communication: "",
          //       leadership: "",
          //       references: "",
          //       awardsandAcknowledgements: [],
          //       interests: [],
          //       experience: [
          //         {
          //           from: "04/2021",
          //           to: "Present",
          //           companyName: "Yozy Technologies LLP",
          //           position: "Software Engineer",
          //           responsibilities: [
          //             "Analyzed business requirement to translate functional requirements into technical requirements and developed web application using MongoDB, Express, Node.js, React.js/Redux and React Native (Mobile App)",
          //             "Develop multiple Mobile applications responsively using React Native with camera access, Microsoft login integration and other features",
          //             "Develop number of React websites with the help of Reactrap, Bootstrap and Material UI frameworks",
          //             "Used React Axios to call web APIs to fetch data from backend and update the states in the store of Redux",
          //             "Adopted MongoDB for data Storage, designed different schemas and data access services to communicate with MongoDB",
          //             "Used NodeJS and Express framework to build server-side logic, and applied with middleware’s to handle http requests",
          //             "Experience with versioning tools like Git-hub and Jira",
          //           ],
          //         },
          //         {
          //           from: "08/2020",
          //           to: "04/2021",
          //           companyName: "Pagelightprime Solutions Prvt Ltd.",
          //           position: "Software Engineer",
          //           responsibilities: [
          //             "Worked in Projects such as PLP and it's working on all mobile devices",
          //             "Experience in designing User Interactive (UI) Web pages and visually appealing User Interfaces with the help of HTML, CSS and style guides",
          //             "Implemented EcmaScript6 (ES6) arrow functions, constants, block-scope variables",
          //             "Strong experience and ability to code handcrafted semantic HTML and CSS with emphasis on browser compatibility",
          //           ],
          //         },
          //       ],
          //       appliedJobTitle: "Frontend Web Developer - React/Node.js",
          //     },
          //     coverLetter: [],
          //     followUp: [],
          //     appliedjobtitle: "Frontend Web Developer - React/Node.js",
          //     firstName: "",
          //     lastName: "",
          //     email: "",
          //     phoneNumber: "",
          //     company: null,
          //     review_counter: 0,
          //     Tsummary:
          //       "Forward-thinking Software Engineer with background working productively in dynamic environments. Fluent in React Js, MongoDB, NodeJS, ExpressJS (MERN) and React Native programming languages used to develop software within IT. Proud team player focused on achieving project objectives with speed and accuracy",
          //     Texperience: [
          //       {
          //         from: "04/2021",
          //         to: "Present",
          //         companyName: "Yozy Technologies LLP",
          //         position: "Software Engineer",
          //         responsibilities: [
          //           "Analyzed business requirement to translate functional requirements into technical requirements and developed web application using MongoDB, Express, Node.js, React.js/Redux and React Native (Mobile App)",
          //           "Develop multiple Mobile applications responsively using React Native with camera access, Microsoft login integration and other features",
          //           "Develop number of React websites with the help of Reactrap, Bootstrap and Material UI frameworks",
          //           "Used React Axios to call web APIs to fetch data from backend and update the states in the store of Redux",
          //           "Adopted MongoDB for data Storage, designed different schemas and data access services to communicate with MongoDB",
          //           "Used NodeJS and Express framework to build server-side logic, and applied with middleware’s to handle http requests",
          //           "Experience with versioning tools like Git-hub and Jira",
          //         ],
          //       },
          //       {
          //         from: "08/2020",
          //         to: "04/2021",
          //         companyName: "Pagelightprime Solutions Prvt Ltd.",
          //         position: "Software Engineer",
          //         responsibilities: [
          //           "Worked in Projects such as PLP and it's working on all mobile devices",
          //           "Experience in designing User Interactive (UI) Web pages and visually appealing User Interfaces with the help of HTML, CSS and style guides",
          //           "Implemented EcmaScript6 (ES6) arrow functions, constants, block-scope variables",
          //           "Strong experience and ability to code handcrafted semantic HTML and CSS with emphasis on browser compatibility",
          //         ],
          //       },
          //     ],
          //     improvements: [],
          //     atsScore: 65,
          //     missingKeywords: [
          //       "Typescript",
          //       "Redux",
          //       "Saga",
          //       "emotion",
          //       "styled components",
          //       "Jest",
          //       "Enzyme",
          //       "React Testing Library",
          //       "Agile",
          //       "JIRA",
          //       "Git",
          //     ],
          //     suggestions: {
          //       summary:
          //         "Highlight experience with Typescript, Redux, Saga, emotion, styled components, Jest, Enzyme, React Testing Library, Agile methodologies, JIRA, and Git.",
          //       experience:
          //         "Include more details about experience with unit testing frameworks, Agile methodologies, and versioning tools like Git and JIRA.",
          //       skills:
          //         "Add proficiency in Typescript, Redux, Saga, emotion, styled components, Jest, Enzyme, React Testing Library, Agile methodologies, JIRA, and Git to the skills section.",
          //       education:
          //         "Consider pursuing a Master's degree in Computer Science, Software Engineering, Information Technology, or a related field to meet the educational requirements.",
          //     },
          //     jobDescription:
          //       "Requirements:\r\n-Bachelor's or Master's degree in Computer Science, Software Engineering, Information Technology, or a related field\r\n-4+ years of experience in development in web technology or framework with Javascript or Typescript and experience in React and Node js with Typescript.\r\n-Strong proficiency in React, Redux, Saga, emotion or styled components and related libraries.\r\n-Strong in HTML, CSS and libraries like bootstrap or tailwind.\r\n-Experience with unit testing frameworks like Jest, Enzyme, or React Testing Library.\r\n-Familiarity with Agile development methodologies and related tools, such as JIRA and Git\r\n-Excellent problem-solving skills and attention to detail\r\n-Strong communication skills and ability to work collaboratively in a team environment.\r\nResponsibilities:\r\n-Design, develop, test, and maintain high-quality web UI\r\n-Collaborate with project managers, business analysts, and other developers to understand project requirements and develop software solutions that meet those requirements\r\n-Write clean, well-documented, and efficient code that follows industry best practices\r\n-Debug and troubleshoot software issues and implement fixes\r\n-Develop and maintain unit tests and integration tests to ensure software quality\r\n-Participate in code reviews and provide constructive feedback to other developers\r\nPreferred:\r\n-Experience with front-end development using Typescript with React\r\n-Experience with NodeJS and Cloud (AWS)\r\n",
          //     summary_improvements:
          //       "Highlight experience with Typescript, Redux, Saga, emotion, styled components, Jest, Enzyme, React Testing Library, Agile methodologies, JIRA, and Git.",
          //     experience_improvements:
          //       "Include more details about experience with unit testing frameworks, Agile methodologies, and versioning tools like Git and JIRA.",
          //     skills_improvements:
          //       "Add proficiency in Typescript, Redux, Saga, emotion, styled components, Jest, Enzyme, React Testing Library, Agile methodologies, JIRA, and Git to the skills section.",
          //     education_improvements:
          //       "Consider pursuing a Master's degree in Computer Science, Software Engineering, Information Technology, or a related field to meet the educational requirements.",
          //     analyze: true,
          //     is_tailored: false,
          //     Tskills: [
          //       "React Native",
          //       "React",
          //       "Mongo DB",
          //       "HTML",
          //       "CSS",
          //       "Express",
          //       "Node",
          //     ],
          //     Teducation: [
          //       {
          //         degree: "Bachelor Of IT",
          //         institution:
          //           "Saranathan College Of Engineering (Anna University)",
          //         from: "2016",
          //         to: "2020",
          //         city: "",
          //         region: "",
          //         description: "",
          //       },
          //     ],
          //   })
          // );
          dispatch(setJobIsLoading(false));
          // setUploadMethod("resume");
          dispatch(setInitResumeType(""));
          dispatch(setInitCvFileType(""));
          dispatch(setInitextractedCVText(""));
          setJobDescription("");
          setInitextractedCVText("");
          setJobDescriptionType("text");
          setSelectedJdFile(null);

          // dispatch(setUserProfileInfo(userInfo));
          // dispatch(
          //   setData({
          //     coverLetter: res?.[0]?.coverLetter,
          //     templates: res?.[0],
          //     application_kit_id: res?.[0]?.Application_id,
          //     followUp: res?.[0]?.followUp,
          //   })
          // );
          // handleRefresh();
          refreshJob();
          getAxios("sub_user_details", "post", { userId: userid }, false)
            .then((res) => {
              dispatch(setSubscriptionDetails(res?.[0]));
            })
            .catch(console.log);
          onComplete();
        })
        .catch((e) => {
          dispatch(setShowAnalyzeScreenModal(false));
          setLoading(false);
          console.error("Generation error:", e);
          dispatch(setError(e.message));
          message.error("Error on generating tailored cv");
        });
      // Create a serializable version of the file data

      // const response = await api.post("cv-store", formData, {
      //   headers: { "Content-Type": "multipart/form-data" },
      // });
      // console.log(response?.data?.[0]?.message?.coverletter, "check response");
      // console.log(response?.data?.[0]?.message?.tailoredcv, "cover letter");
      // // console.log(
      // //   JSON.parse(response.data.message?.tailoredcv),
      // //   "tailored data"
      // // );
      // // Store only serializable data
      // dispatch(
      //   setData({
      //     coverLetter: response?.data?.[0]?.message?.coverletter,
      //     templates: response?.data?.[0]?.message?.tailoredcv,
      //     // followupEmail: response.data.followupEmail,
      //     fileInfo: fileData, // Store file metadata instead of the File object
      //   })
      // );
    } catch (err) {
      console.error("Generation error:", err);
      dispatch(setError(err.message));
      dispatch(setLoading(true));
      dispatch(setIsAnalyze(true));

      // dispatch(setData(null));
    }
  };

  const handleFileChange = (event, type) => {
    const selectedFile = event.target.files[0];

    if (!selectedFile) return;
    setSelectedJdFile(selectedFile);
    // Check if file is a Word document
    if (
      selectedFile.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      setJdFileType("docx");
      // Read file as ArrayBuffer
      const reader = new FileReader();
      reader.readAsArrayBuffer(selectedFile);

      reader.onload = (event) => {
        const arrayBuffer = event.target.result;

        // Extract text using Mammoth.js
        Mammoth.extractRawText({ arrayBuffer })
          .then((result) => {
            setJobDescription(result.value);
          })
          .catch((error) => {
            console.error("Error extracting text:", error);
          });
      };
    } else {
      setJdFileType("pdf");
      setJobDescription("");
    }
  };

  // Update handleDragOver and handleDragLeave to handle types
  const handleDragOver = (event, type) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy"; // Visual feedback
    if (type === "cv") setIsDraggingCV(true);
    if (type === "jd") setIsDraggingJD(true);
  };

  const handleDragLeave = (type) => {
    if (type === "cv") setIsDraggingCV(false);
    if (type === "jd") setIsDraggingJD(false);
  };

  // Update handleDrop to reset the correct dragging state
  const handleDrop = (event, type) => {
    event.preventDefault();
    if (type === "cv") setIsDraggingCV(false);
    if (type === "jd") setIsDraggingJD(false);

    if (!event.dataTransfer.files.length) return;
    const droppedFile = event.dataTransfer.files[0];

    setSelectedJdFile(droppedFile); // Corrected typo here
    extractTextFromFile(droppedFile, setJobDescription, setJdFileType);
  };

  const extractTextFromFile = (file, setText, setFileType) => {
    if (
      file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      setFileType("docx");
      const reader = new FileReader();
      reader.readAsArrayBuffer(file);
      reader.onload = (event) => {
        const arrayBuffer = event.target.result;
        Mammoth.extractRawText({ arrayBuffer })
          .then((result) => setText(result.value))
          .catch((error) => console.error("Error extracting text:", error));
      };
    } else {
      setFileType("pdf");
      setText("");
    }
  };

  const checkJdData =
    jobDescriptionType == "upload" && jdFileType == "pdf"
      ? !selectedJdFile
      : !jobDescription?.trim();
  // const checkCvData =
  //   resumeType == "upload" && cvFileType == "pdf"
  //     ? !file
  //     : resumeType == "linkedin"
  //     ? !linkedinURL?.trim()
  //     : !extractedCVText?.trim();
  const checkCvData =
    initResumeType == "resume" && initCvFileType === "pdf"
      ? !originalFile
      : initResumeType === "linkedin"
      ? !linkedinUrl?.trim()
      : !initextractedCVText?.trim();

  console.log(
    initResumeType === "linkedin",
    !linkedinUrl?.trim(),
    linkedinUrl,
    !initextractedCVText?.trim(),
    "check cv data"
  );

  const getFileExtension = (filename) => {
    return filename?.split(".").pop().toUpperCase();
  };

  const onChangeTone = (details, value) => {
    console.log(details, value, "value");
    setTone(value);
    setToneDetails(details);
  };

  const modalContent = (
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl px-8 py-4 z-10 max-h-[95vh] overflow-y-auto scrollbar-hide">
      <h1 className="text-2xl font-bold text-gray-900 text-center">
        Let’s Tailor Your Application for the Perfect Job!
      </h1>

      {/* Progress Steps */}
      {isModal && (
        <div className="flex items-center justify-center my-6">
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-semibold">
              ✓
            </div>
            <div className="text-sm font-medium text-gray-900 mt-2">
              Current Resume
            </div>
          </div>
          <div className="w-24 h-[1px] bg-gray-300 mx-2"></div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-semibold">
              ✓
            </div>
            <div className="text-sm font-medium text-gray-900 mt-2">
              Your Profile
            </div>
          </div>
          <div className="w-24 h-[1px] bg-gray-300 mx-2"></div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
              3
            </div>
            <div className="text-sm font-medium text-gray-900 mt-2">
              Your Tailored Application
            </div>
          </div>
        </div>
      )}

      {console.log(initResumeType, "check init resume type")}
      {/* Resume Preview Section */}
      {initResumeType == "resume" && resumeData && (
        <div className="mt-2 border border-gray-200 rounded-lg px-4 py-2">
          <div className="flex items-start">
            <div className="bg-blue-100 p-3 rounded-lg">
              <FileIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <h3 className="font-medium text-gray-900">Uploaded Resume</h3>
              <p className="text-sm text-gray-500 mt-1">{resumeData.name}</p>
              {/* <div className="mt-2 text-xs text-gray-500 flex items-center">
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
              Ready for tailoring
            </div> */}
            </div>
          </div>
        </div>
      )}

      {/* LinkedIn URL Preview Section */}
      {initResumeType == "linkedin" && linkedinUrl && (
        <div className="mt-4 border border-gray-200 rounded-lg p-4">
          <div className="flex items-start">
            <div className="bg-blue-100 p-3 rounded-lg">
              <LinkedinIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <h3 className="font-medium text-gray-900">
                Connected LinkedIn Profile
              </h3>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-500 mt-1 underline break-all"
              >
                {linkedinUrl}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Job Description Input */}
      <div className="flex space-x-2 mt-4">
        <button
          className={`px-4 py-1 text-sm rounded-md border-2 ${
            jobDescriptionType === "text"
              ? "text-primarybtn border-primarybtn"
              : "bg-gray-200"
          }`}
          onClick={() => handleJobDescriptionType("text")}
        >
          Enter Text
        </button>
        <button
          className={`px-4 py-1 text-sm rounded-md border-2 ${
            jobDescriptionType === "upload"
              ? "text-primarybtn border-primarybtn"
              : "bg-gray-200"
          }`}
          onClick={() => handleJobDescriptionType("upload")}
        >
          Upload File
        </button>
        {/* <button
                        className={`px-4 py-2 text-sm rounded-md border-2 ${
                          jobDescriptionType === "linkedin"
                            ? "text-primarybtn border-primarybtn"
                            : "bg-gray-200"
                        }`}
                        disabled={true}
                        onClick={() => handleJobDescriptionType("linkedin")}
                      >
                        Job URL
                      </button> */}
      </div>
      <div className="mt-2">
        {jobDescriptionType === "text" && (
          <div>
            <label
              htmlFor="jobDescription"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Enter the job description so we can customize your application kit
              for a better match
            </label>
            <textarea
              id="jobDescription"
              rows={6}
              className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              placeholder="Paste the job description or key job requirements here...
"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
          </div>
        )}
        {jobDescriptionType === "upload" && (
          <div
            data-drop-target="jd"
            className={`mt-3  bg-primarybtn rounded-lg p-6 cursor-pointer text-center transition 
                              ${
                                isDraggingJD
                                  ? " bg-primarybtn bg-primarybtn"
                                  : "border-gray-300 hover:border-primarybtn"
                              }
                              ${selectedJdFile ? "border-primarybtn" : ""}`}
            onDragOver={(e) => handleDragOver(e, "jd")}
            onDragLeave={() => handleDragLeave("jd")}
            onDrop={(event) => handleDrop(event, "jd")}
            onClick={() => jdFileRef.current?.click()}
          >
            <input
              type="file"
              ref={jdFileRef}
              onChange={(e) => handleFileChange(e, "jd")}
              accept=".pdf,.docx"
              className="hidden"
            />
            <DocumentArrowUpIcon
              className={`mx-auto h-12 w-12 ${
                selectedJdFile ? "text-white" : "text-white"
              }`}
            />

            <p className="mt-2 text-sm text-white text-center">
              Drag & Drop your Job Description or <b>Click to Upload</b>
              <br />
              <span className="text-xs">(Supports PDF or DOCX, Max 2MB)</span>
            </p>
          </div>
        )}
        {jobDescriptionType === "linkedin" && (
          <input
            type="text"
            className="mt-3 w-full px-3 py-2 border rounded-md"
            // className={`mt-3 w-full px-3 py-2 border rounded-md
            //   ${
            //   jobDescription?.trim() && !isValidURL(jobDescription)
            //     ? "border-gray-300"
            //     : "border-red-500"
            // }
            // `}
            placeholder="Enter your LinkedIn Job Description"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
        )}
      </div>
      {selectedJdFile && (
        <div className="mb-6 mt-6">
          <h3 className="text-lg font-semibold mb-3">Uploaded JD</h3>
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 flex items-center justify-between">
            <div className="flex items-center">
              <div className="bg-green-100 p-2 rounded-lg">
                <FileIcon className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-3">
                <p className="font-medium text-gray-900">
                  {selectedJdFile.name}
                </p>
                <p className="text-sm text-gray-500">
                  {getFileExtension(selectedJdFile.name)}
                </p>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedJdFile(null);
              }}
              className="text-red-500 hover:text-red-700"
            >
              <Trash2Icon className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
      <div className="mt-4">
        <ToneSlider value={tone} onChange={onChangeTone} />
      </div>
      {/* Action Buttons */}
      <div className="mt-4 flex justify-between items-center">
        <button
          onClick={isModal ? null : handleClose}
          className="text-gray-600 hover:text-gray-900 font-medium"
          style={{ visibility: isModal ? "hidden" : "visible" }}
        >
          Close
        </button>
        {console.log(checkJdData, checkCvData, "check onclick condition")}
        <button
          onClick={handleAnalyze}
          disabled={checkJdData || checkCvData}
          className={`
            flex items-center px-6 py-3 rounded-lg font-medium
            ${
              !checkJdData && !checkCvData
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }
          `}
        >
          Generate My Tailored Application
          <ArrowRightIcon className="ml-2 h-5 w-5" />
        </button>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
        {modalContent}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-100 bg-opacity-75">
      {modalContent}
      {/* <ApplicationKitModal
        isOpen={showApplicationKit}
        onClose={handleApplicationKitClose}
      /> */}
    </div>
  );
}

export default CreateApplicationKit;
