import { Fragment, useEffect, useState } from "react";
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

const CoverLetterModal = ({ isOpen, onClose, selectedCV, edit }) => {
  const [coverLetter, setCoverLetter] = useState(
    Array.isArray(selectedCV?.coverLetter) ? selectedCV.coverLetter : []
  );
  const [textInput, setTextInput] = useState("");
  const [hasChanges, setHasChanges] = useState(false);
  const [regenerateDisable, setRegenerateDisable] = useState(false);
  const { data } = useSelector((state) => state.applicationKit);
  const dispatch = useDispatch();
  const { userProfileInfo } = useSelector((state) => state.auth);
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

  const generateDocx = async () => {
    try {
      const templateName = "CoverLetter";
      const response = await fetch(`/templates/${templateName}.docx`);

      const updatedCoverLetter = {
        name:
          (selectedCV?.firstName || userProfileInfo?.profile?.firstName || "") +
          " " +
          (selectedCV?.lastName || userProfileInfo?.profile?.lastName || ""),
        phoneNumber:
          selectedCV?.phoneNumber || userProfileInfo?.profile?.phoneNumber,
        email: selectedCV?.email || userProfileInfo?.profile?.email,
        coverLetter: coverLetter.join("\n"),
      };
      console.log(updatedCoverLetter, "updatedCoverLetter");
      if (!response.ok) throw new Error("Failed to load DOCX template.");

      const templateBlob = await response.blob();
      const arrayBuffer = await templateBlob.arrayBuffer();

      const zip = new PizZip(arrayBuffer);
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });
      await doc.resolveData(updatedCoverLetter);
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
  const handleDownloadDocx = async () => {
    try {
      const docxBlob = await generateDocx();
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

  // const handleDownloadDocx = () => {
  //   const fullName =
  //     (selectedCV?.firstName || userProfileInfo?.profile?.firstName || "") +
  //     " " +
  //     (selectedCV?.lastName || userProfileInfo?.profile?.lastName || "");

  //   const paragraphs = downloaddata.map(
  //     (para) => para.replace(/<\/?[^>]+(>|$)/g, "") // strip HTML tags
  //   );

  //   // Construct basic document XML (can be improved with template if needed)
  //   const docContent = `
  //     <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  //       <w:body>
  //         ${paragraphs
  //           .map(
  //             (p) => `
  //           <w:p>
  //             <w:r><w:t>${p}</w:t></w:r>
  //           </w:p>`
  //           )
  //           .join("")}
  //       </w:body>
  //     </w:document>
  //   `;

  //   // Create a zip and generate .docx
  //   const zip = new PizZip();
  //   zip.file("word/document.xml", docContent);

  //   // Add minimal required files for .docx structure
  //   zip.file(
  //     "[Content_Types].xml",
  //     `<?xml version="1.0" encoding="UTF-8"?>
  //     <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  //       <Default Extension="xml" ContentType="application/xml"/>
  //       <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  //     </Types>`
  //   );

  //   zip.file(
  //     "_rels/.rels",
  //     `<?xml version="1.0" encoding="UTF-8"?>
  //     <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  //       <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  //     </Relationships>`
  //   );

  //   // Create and download .docx
  //   const blob = zip.generate({ type: "blob" });
  //   const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  //   saveAs(blob, `${fullName}_cover_letter_${timestamp}.docx`);
  // };

  const handleClose = () => {
    onClose();
    setTextInput("");
    setRegenerateDisable(false);
  };
  const handleRegenerate = async () => {
    setRegenerateDisable(true);

    if (textInput.trim()) {
      // const filterationOptions = TONE_OPTIONS?.filter(
      //   (x) => x.label == textInput?.trim()?.split(" ")?.pop()
      // );
      // const promptText =
      //   filterationOptions?.length > 0
      //     ? filterationOptions[0]?.description
      //     : textInput;
      try {
        const postdata = {
          coverLetter: coverLetter,
          improvementRequest: textInput,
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
  const handleSave = async () => {
    try {
      const postData = {
        appkitid: selectedCV?.application_kit_id,
        coverLetter: coverLetter,
      };
      await getAxios("patchCL", "patch", postData, false)
        .then(async (res) => {
          await refreshApplications();
          await handleClose();
          dispatch(
            setData({
              ...data, // Spread the current state
              coverLetter: res?.[0]?.coverLetter, // Update only coverLetter
            })
          );
          message.success("Cover letter saved successfully!");
          setHasChanges(false);
        })
        .catch((e) => {
          console.log(e);
        });
    } catch (error) {
      console.error("Error saving cover letter:", error);
    }
  };

  const downloaddata = edit ? coverLetter : selectedCV?.coverLetter;

  const handleCopyText = () => {
    const text = downloaddata.join("\n\n");
    navigator.clipboard.writeText(text);
    message.success("Cover letter copied to clipboard!");
  };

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
  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={() => {}}>
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50" />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Panel className="relative bg-white w-full max-w-4xl h-[90vh] rounded-lg shadow-xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center bg-gray-100 p-4 border-b">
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
              <button
                onClick={handleClose}
                className="p-2 rounded-full hover:bg-gray-200"
              >
                <XMarkIcon className="h-6 w-6 text-gray-700" />
              </button>
            </div>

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
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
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
                {selectedCV?.phoneNumber ||
                  userProfileInfo?.profile?.phoneNumber}{" "}
                {selectedCV?.email && "• 📧"} {selectedCV?.email}
              </p>
              <hr className="my-4" />

              {/* Display cover letter */}
              {!edit &&
                selectedCV?.coverLetter?.map((paragraph, index) => (
                  <p
                    key={index}
                    dangerouslySetInnerHTML={{ __html: paragraph }}
                    className="mb-3"
                  />
                ))}

              {edit && (
                <textarea
                  className="w-full p-3 resize-y outline-none focus:ring-0 overflow-auto"
                  style={{ minHeight: "50vh", maxHeight: "60vh" }}
                  value={coverLetter.join("\n")}
                  disabled={!edit}
                  onChange={(e) => {
                    setCoverLetter(e.target.value.split("\n"));
                    setHasChanges(true);
                  }}
                />
              )}
            </div>

            {/* Footer */}
            {edit && (
              <div className="p-4 border-t bg-gray-50">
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
                    className={`px-4 py-2 rounded-lg text-sm text-white flex items-center justify-center gap-2 bg-purple-600 "
                      ${regenerateDisable ? "cursor-not-allowed" : ""}
                  
                  `}
                  >
                    {regenerateDisable ? (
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
                    className="px-3 py-1 bg-gray-200 rounded-full text-sm"
                  >
                    Make more formal
                  </button>
                  <button
                    disabled={regenerateDisable}
                    onClick={() => handleOptionClick("Make more catchy")}
                    className="px-3 py-1 bg-gray-200 rounded-full text-sm"
                  >
                    Make more catchy
                  </button>
                  <button
                    disabled={regenerateDisable}
                    onClick={() => handleOptionClick("Make it shorter")}
                    className="px-3 py-1 bg-gray-200 rounded-full text-sm"
                  >
                    Make it shorter
                  </button>
                  <button
                    disabled={regenerateDisable}
                    onClick={() => handleOptionClick("Make it creative")}
                    className="px-3 py-1 bg-gray-200 rounded-full text-sm"
                  >
                    Make it creative
                  </button>
                  <button
                    disabled={regenerateDisable}
                    onClick={() => handleOptionClick("Make it concise")}
                    className="px-3 py-1 bg-gray-200 rounded-full text-sm"
                  >
                    Make it concise
                  </button>
                </div>
                <div className="flex justify-end space-x-4 mt-4">
                  {hasChanges && (
                    <button
                      onClick={handleSave}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm"
                    >
                      Save
                    </button>
                  )}
                </div>
              </div>
            )}
          </Dialog.Panel>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default CoverLetterModal;
