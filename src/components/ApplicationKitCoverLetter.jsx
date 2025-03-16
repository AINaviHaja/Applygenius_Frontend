import { useState, useRef } from "react";
import {
  ArrowDownTrayIcon,
  DocumentDuplicateIcon,
} from "@heroicons/react/24/outline";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useSelector } from "react-redux";
import { PencilIcon } from "lucide-react";
import CoverLetterModal from "./CoverLetterModal";

export default function CoverLetter() {
  const { data } = useSelector((state) => state.applicationKit);
  const coverLetterData = data?.coverLetter;
  const [copied, setCopied] = useState(false);
  const coverLetterRef = useRef(null);
  const [showCoverLetter, setShowCoverLetter] = useState(false);
  const { userProfileInfo } = useSelector((state) => state.auth);

  const handleDownloadPdf = async () => {
    const pdf = new jsPDF({
      orientation: "p",
      unit: "mm",
      format: "a4",
    });
    // console.log(
    //   data?.templates?.phoneNumber,
    //   data?.templates?.email,
    //   "divviya"
    // );
    const name =
      (data?.templates?.firstName ||
        userProfileInfo?.profile?.firstName ||
        "") +
      " " +
      (data?.templates?.lastName || userProfileInfo?.profile?.lastName || "");
    const phoneNumber =
      data?.templates?.phoneNumber ||
      userProfileInfo?.profile?.phoneNumber ||
      "";
    const email = data?.templates?.email || "";
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    // console.log(phoneNumber, email, "pdf");
    // Set page width
    const pageWidth = pdf.internal.pageSize.getWidth();
    let yPosition = 30; // Start position for text

    // **Header Section (Fixed)**
    pdf.setFont("times", "bold");
    pdf.setFontSize(22);
    pdf.text(name, 15, yPosition);

    pdf.setFont("times", "normal");
    pdf.setFontSize(12);
    yPosition += 10; // Move down

    phoneNumber && pdf.text("Phone: " + phoneNumber, 15, yPosition);
    yPosition += 7;
    pdf.text("Email: " + email, 15, yPosition);
    yPosition += 10;

    pdf.setDrawColor(200); // Light gray line
    pdf.line(15, yPosition, pageWidth - 15, yPosition);
    yPosition += 10;

    // **Cover Letter Content**
    pdf.setFontSize(12);
    pdf.setFont("times", "normal");

    coverLetterData.forEach((paragraph) => {
      const processedText = paragraph.replace(/<[^>]+>/g, ""); // Remove HTML tags
      const splitText = pdf.splitTextToSize(processedText, pageWidth - 30);

      if (
        yPosition + splitText.length * 7 >
        pdf.internal.pageSize.height - 20
      ) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.text(splitText, 15, yPosition);
      yPosition += splitText.length * 7;
    });

    pdf.save(
      (data?.templates?.firstName ||
        userProfileInfo?.profile?.firstName ||
        "") +
        "_" +
        (data?.templates?.lastName ||
          userProfileInfo?.profile?.lastName ||
          "") +
        "_cover_letter_" +
        timestamp +
        ".pdf"
    );
  };

  const handleCopy = () => {
    const plainText = coverLetterData
      .map((p) => p.replace(/<[^>]+>/g, ""))
      .join("\n\n");
    navigator.clipboard.writeText(plainText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEdit = () => {
    setShowCoverLetter(true);
  };
  // console.log(data, "set cv data");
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
  // console.log(selectedCV, "check selected cv");
  return (
    <div>
      <div
        ref={coverLetterRef}
        className="prose prose-sm overflow-y-auto mb-4 text-gray-700"
      >
        {coverLetterData?.map((paragraph, index) => (
          <p
            key={index}
            dangerouslySetInnerHTML={{ __html: paragraph }}
            className="mb-3"
          />
        ))}
      </div>
      <div className="space-y-3">
        <button
          onClick={handleCopy}
          className="w-full flex items-center justify-center px-4 py-2 border border-gray-500 rounded-full text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 transition"
        >
          <DocumentDuplicateIcon className="h-5 w-5 mr-2" />
          {copied ? "Copied!" : "Copy"}
        </button>
        <button
          onClick={handleEdit}
          className="w-full flex items-center justify-center px-4 py-2 rounded-full text-sm font-semibold text-white bg-primarybtn hover:bg-primarybtn transition duration-200"
        >
          <PencilIcon className="h-5 w-5 mr-2" />
          Edit Cover letter
        </button>
        <button
          onClick={handleDownloadPdf}
          className="w-full flex items-center justify-center px-4 py-2 border border-gray-500 rounded-full text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 transition"
        >
          <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
          Download PDF
        </button>
      </div>

      <CoverLetterModal
        isOpen={showCoverLetter}
        onClose={() => setShowCoverLetter(false)}
        selectedCV={selectedCV}
        edit={true}
      />
    </div>
  );
}
