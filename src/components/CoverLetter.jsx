import { Fragment, useEffect, useRef, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import {
  DocumentArrowDownIcon,
  ClipboardIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { getAxios } from "../../api/axiosInstance";
import {
  setData,
  setJobData,
  setJobError,
  setJobLoading,
} from "../store/slices/applicationKitSlice";
import { useDispatch, useSelector } from "react-redux";
import { message } from "antd";
import Cookies from "js-cookie";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { saveAs } from "file-saver";
import { ClipboardCopy } from "lucide-react";

const CoverLetter = ({
  isOpen,
  onClose,
  selectedCV,
  edit,
  textInput,
  setTextInput,
  hasChanges,
  setHasChanges,
  regenerateDisable,
  setRegenerateDisable,
  coverLetter,
  setCoverLetter,
  tailored_for,
}) => {
  const { data, selectedApplicationKit } = useSelector(
    (state) => state.applicationKit
  );
  const dispatch = useDispatch();
  const { userProfileInfo } = useSelector((state) => state.auth);
  const textAreaRef = useRef(null);

  const autoResize = (textarea) => {
    textarea.style.height = "auto"; // Reset height
    textarea.style.height = textarea.scrollHeight + "px"; // Set to scrollHeight
  };

  // Optional: auto-resize on mount or content change
  useEffect(() => {
    if (textAreaRef.current) autoResize(textAreaRef.current);
  }, [coverLetter]);
  const handleOptionClick = (option) => {
    setTextInput(option);
  };

  const TONE_OPTIONS = [
    {
      label: "Informal",
      description:
        "Friendly and conversational — ideal for startups, creative teams, and companies with a casual culture.",
    },
    {
      label: "Semi-Casual",
      description:
        "Balanced and relaxed — suitable for modern tech companies and collaborative environments.",
    },
    {
      label: "Neutral",
      description:
        "Professional but not stiff — versatile tone that works well for most industries.",
    },
    {
      label: "Semi-Formal",
      description:
        "More polished and structured — good for established companies or client-facing roles.",
    },
    {
      label: "Formal",
      description:
        "Highly professional and serious — best for corporate, finance, law, or academic positions.",
    },
  ];

  const handleClose = () => {
    onClose();
    setTextInput("");
    setRegenerateDisable(false);
  };

  const handleRegenerate = async () => {
    setRegenerateDisable(true);

    if (textInput.trim()) {
      try {
        const postdata = {
          coverLetter: coverLetter,
          improvementRequest: textInput,
          type: tailored_for || "standard",
        };
        const response = await getAxios("coverletter", "post", postdata, false);
        setRegenerateDisable(false);
        const data = await response?.[0]?.coverLetter;
        setCoverLetter(Array.isArray(data) ? data : [data]);
        setHasChanges(true);
        setTextInput("");
        message.success("Cover letter regenerated successfully");
      } catch (error) {
        console.error("Error regenerating cover letter:", error);
        message.error("Error regenerating cover letter");
        setRegenerateDisable(false);
      }
    }
  };

  const userid = Cookies.get("userid");

  const downloaddata = coverLetter;

  console.log(coverLetter, selectedCV?.coverLetter, "check cover letter");

  const handleDownloadPDF = () => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const doc = new jsPDF("p", "mm", "a4"); // A4 size in portrait mode

    const marginLeft = 10;
    const marginTop = 20;
    const maxWidth = 190; // Maximum text width
    const lineHeight = 8; // Line spacing
    let cursorY = marginTop; // Initial cursor position

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text(
      (selectedCV?.firstName || userProfileInfo?.profile?.firstName || "") +
        " " +
        (selectedCV?.lastName || userProfileInfo?.profile?.lastName || ""),
      marginLeft,
      cursorY
    );
    cursorY += 10; // Move cursor down

    // Contact Info
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.text(
      `${selectedCV?.phoneNumber || ""}  •   ${selectedCV?.email || ""}`,
      marginLeft,
      cursorY
    );
    cursorY += 10;

    // Horizontal line separator
    doc.setDrawColor(150, 150, 150);
    doc.line(marginLeft, cursorY, 200, cursorY);
    cursorY += 10;

    // Add Cover Letter Content
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);

    downloaddata?.forEach((paragraph, index) => {
      let splitText = doc.splitTextToSize(
        paragraph.replace(/<\/?[^>]+(>|$)/g, ""),
        maxWidth
      );

      if (cursorY + splitText.length * lineHeight > 280) {
        doc.addPage(); // Add new page if text exceeds page height
        cursorY = marginTop; // Reset cursor for new page
      }

      doc.text(splitText, marginLeft, cursorY);
      cursorY += splitText.length * lineHeight;
    });

    doc.save(
      (selectedCV?.firstName || userProfileInfo?.profile?.firstName || "") +
        " " +
        (selectedCV?.lastName || userProfileInfo?.profile?.lastName || "") +
        "_cover_letter_" +
        timestamp +
        ".pdf"
    );
  };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"; // Disable background scroll
    } else {
      document.body.style.overflow = "auto"; // Restore scrolling when closed
    }
  }, [isOpen]);
  // console.log(userProfileInfo?.profile, "check profile");
  const handleCopyText = () => {
    const text = coverLetter.join("\n\n");
    navigator.clipboard.writeText(text);
    message.success("Cover letter copied to clipboard!");
  };

  return (
    <>
      {/* Content (Only this should scroll) */}
      <div
        // className="flex-1 p-6 overflow-y-auto hidden-scrollbar"
        className="flex-1 p-6 overflow-y-auto"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          overflowY: "scroll",
        }}
        id="cover-letter-content"
      >
        <div className="flex items-start justify-between mb-2">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {(selectedCV?.firstName ||
                userProfileInfo?.profile?.firstName ||
                "") +
                " " +
                (selectedCV?.lastName ||
                  userProfileInfo?.profile?.lastName ||
                  "")}
            </h2>
            <p className="text-gray-600">
              {(selectedCV?.phoneNumber ||
                userProfileInfo?.profile?.phoneNumber) &&
                "📞"}{" "}
              {selectedCV?.phoneNumber || userProfileInfo?.profile?.phoneNumber}{" "}
              {selectedCV?.email && "• 📧"} {selectedCV?.email}
            </p>
          </div>

          <button
            onClick={handleCopyText}
            className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-600 transition"
            title="Copy to clipboard"
          >
            <ClipboardCopy className="w-5 h-5" />
          </button>
        </div>
        <hr className="my-4" />

        {/* Display cover letter */}
        {/* {!edit &&
          selectedCV?.coverLetter?.map((paragraph, index) => (
            <p
              key={index}
              dangerouslySetInnerHTML={{ __html: paragraph }}
              className="mb-3"
            />
          ))} */}

        {/* {edit && ( */}
        {/* <textarea
          className="w-full p-3 resize-y outline-none focus:ring-0 overflow-auto"
          style={{ minHeight: "100vh", maxHeight: "100vh" }}
          value={coverLetter.join("\n")}
          disabled={!edit}
          onChange={(e) => {
            setCoverLetter(e.target.value.split("\n"));
            setHasChanges(true);
          }}
        /> */}
        <textarea
          className="w-full p-3 resize-none outline-none focus:ring-0 overflow-hidden"
          rows={1} // Initial number of rows
          value={coverLetter.join("\n")}
          // disabled={edit}
          onChange={(e) => {
            setCoverLetter(e.target.value.split("\n"));
            setHasChanges(true);
            autoResize(e.target);
          }}
          ref={textAreaRef}
        />

        {/* )} */}
      </div>

      {/* Footer */}
      {/* {edit && ( */}
      <div className="px-4 pt-4 border-t ">
        <div className="flex justify-between gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="What would you like to change?"
            className="w-full p-3 border rounded-lg h-9"
          />
          <button
            onClick={handleRegenerate}
            disabled={regenerateDisable || !textInput}
            className={`px-4 py-2 text-white rounded-lg text-sm flex items-center justify-center gap-2 bg-purple-600 "
              ${regenerateDisable ? "cursor-not-allowed" : ""}
          
          `}
          >
            {regenerateDisable ? (
              <>
                <svg className="animate-spin h-6 w-6 mr-2" viewBox="0 0 50 50">
                  <defs>
                    <linearGradient
                      id="spinner-white-gradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="white" />
                      <stop offset="100%" stopColor="white" stopOpacity="0" />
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
                Processing...
              </>
            ) : (
              "Regenerate"
            )}
          </button>
        </div>

        <div className="flex space-x-2 mt-3">
          <button
            disabled={regenerateDisable}
            onClick={() => handleOptionClick("Make more formal")}
            className="px-3 py-1 bg-gray-200 rounded-full text-xs"
          >
            Make more formal
          </button>
          <button
            disabled={regenerateDisable}
            onClick={() => handleOptionClick("Make more catchy")}
            className="px-3 py-1 bg-gray-200 rounded-full text-xs"
          >
            Make more catchy
          </button>
          <button
            disabled={regenerateDisable}
            onClick={() => handleOptionClick("Make it shorter")}
            className="px-3 py-1 bg-gray-200 rounded-full text-xs"
          >
            Make it shorter
          </button>
          <button
            disabled={regenerateDisable}
            onClick={() => handleOptionClick("Make it creative")}
            className="px-3 py-1 bg-gray-200 rounded-full text-xs"
          >
            Make it creative
          </button>
          <button
            disabled={regenerateDisable}
            onClick={() => handleOptionClick("Make it concise")}
            className="px-3 py-1 bg-gray-200 rounded-full text-xs"
          >
            Make it concise
          </button>
        </div>

        {/* <div className="flex justify-between items-center p-4 border-b">
          <div className="flex space-x-3">
            <button
              onClick={handleDownloadPDF}
              className="px-4 py-2 bg-primarybtn text-white rounded-lg"
            >
              Download PDF
            </button>
            <button
              onClick={handleDownloadDocx}
              className="px-4 py-2 bg-primarybtn text-white rounded-lg"
            >
              Download DOCX
            </button>
            <button
              onClick={handleCopyText}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg"
            >
              Copy
            </button>
          </div>
        </div> */}
      </div>
      {/* )} */}
    </>
  );
};

export default CoverLetter;
