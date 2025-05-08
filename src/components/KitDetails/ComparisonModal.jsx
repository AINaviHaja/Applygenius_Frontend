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
import { ArrowUpCircleIcon, SparklesIcon } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import HtmlPreview from "../htmlPreview";
import { message, Tooltip } from "antd";

import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import Cookies from "js-cookie";
import ResumeDisplay from "./ResumeDisplay";
import TailoredResume from "./TailoredResume";

function ComparisonModal({
  showBeforeAfterModal,
  setShowBeforeAfterModal,
  previewApplication,
  onClose,
}) {
  const dispatch = useDispatch();
  const { showFullScreenModal, jobTitle, extractedDetails, templateName } =
    useSelector((state) => state.resume);

  const { userProfileInfo } = useSelector((state) => state.auth);
  const { data, selectedApplicationKit } = useSelector(
    (state) => state.applicationKit
  );
  console.log(previewApplication, "check preview data");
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
    let processedHtml = await HtmlPreview(
      resumeData,
      userProfileInfo,
      "",
      true
    );
    // console.log(templateName, "template name 117");
    setTemplate(processedHtml);
  };

  // Process and update the HTML template whenever the base template or resume data changes.
  useEffect(() => {
    if (!baseTemplate) return;

    fetchTemplate(); // Call the async function inside useEffect
    // console.log("html preview fetch called");
  }, [baseTemplate, resumeData]);

  console.log(resumeData, "resume data 118", selectedApplicationKit);
  useEffect(() => {
    if (extractedDetails) {
      const location = userProfileInfo?.profile?.location;
      setTimeout(() => {
        setResumeData({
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
        });
      }, 50);
    }
  }, [extractedDetails]);

  console.log(previewApplication, "check resume data", resumeData);
  return (
    <>
      <Transition.Root
        show={showBeforeAfterModal}
        as={Fragment}
        unmount={false}
      >
        <Dialog
          as="div"
          className="fixed inset-0 z-50 flex items-center justify-center"
          // initialFocus={templateRef} // Try focusing on an element inside the modal
          onClose={() => {
            setShowBeforeAfterModal(false);
          }}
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
            <div className="sticky top-0 z-10 bg-gray-100 px-8 py-6 border-b border-gray-200 rounded-t-xl flex items-center justify-between">
              <Dialog.Title className="text-2xl font-bold text-gray-900">
                Resume Comparison
              </Dialog.Title>
              <button
                type="button"
                className="rounded-full p-2 text-gray-400 hover:text-gray-500 focus:outline-none transition-transform duration-300 hover:rotate-180"
                onClick={() => setShowBeforeAfterModal(false)}
              >
                <span className="sr-only">Close</span>
                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
            {/* Main Section: Left (Form) & Right (Preview) */}
            <div className="flex flex-col sm:flex-row flex-1">
              {/* Left Side: Editable Form */}
              <div className="w-full sm:w-[50%] p-6 shadow-sm overflow-y-auto ">
                <div className="flex-1 overflow-y-auto ">
                  {/* Title for CV Analysis Report */}
                  <div className="flex items-center justify-center mb-6">
                    <h2 className="text-xl font-bold text-blue-800 flex items-center gap-2">
                      Original CV
                      {/* <span className="bg-blue-100 text-blue-600 text-xs px-2 py-0.5 rounded-full">
                        Original
                      </span> */}
                    </h2>
                  </div>
                  <ResumeDisplay
                    resumeData={previewApplication?.previewApplication}
                  />
                </div>
              </div>

              {/* Right Side: Resume Preview */}
              <div className="w-full sm:w-[50%] p-6 shadow-sm overflow-y-auto ">
                {/* <div className="w-full sm:w-[50%] bg-gray-100 sticky top-0 h-screen flex flex-col pt-6 pb-20"> */}
                {/* Main Preview Content (Resume or Cover Letter) */}
                {/* <div className="flex-1 overflow-y-auto px-6 py-2 bg-white bg-white p-6 rounded-xl shadow-md space-y-6 text-gray-800 max-w-4xl mx-auto">
                  <div
                    ref={templateRef}
                    dangerouslySetInnerHTML={{ __html: template }}
                  />
                </div> */}
                <div className="flex-1 overflow-y-auto ">
                  {/* Title for CV Analysis Report */}
                  <div className="flex items-center justify-center mb-6">
                    <h2 className="text-xl font-bold text-green-800 flex items-center gap-2">
                      Tailored CV
                      {/* <span className="bg-green-100 text-green-600 text-xs px-2 py-0.5 rounded-full">
                        Tailored
                      </span> */}
                    </h2>
                  </div>
                  <ResumeDisplay
                    resumeData={previewApplication?.previewApplication}
                    previewApplication={previewApplication}
                    istailored={true}
                  />
                </div>
                {/* <TailoredResume
                  resumeData={previewApplication?.Cv_data}
                  previewApplication={previewApplication}
                /> */}
              </div>
            </div>
          </Dialog.Panel>
        </Dialog>
      </Transition.Root>
    </>
  );
}

export default ComparisonModal;
