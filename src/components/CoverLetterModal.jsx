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
import { setData } from "../store/slices/applicationKitSlice";
import { useDispatch, useSelector } from "react-redux";
import { message } from "antd";

const CoverLetterModal = ({ isOpen, onClose, selectedCV, edit }) => {
  const [coverLetter, setCoverLetter] = useState(
    Array.isArray(selectedCV?.coverLetter) ? selectedCV.coverLetter : []
  );
  const [textInput, setTextInput] = useState("");
  const [hasChanges, setHasChanges] = useState(false);
  const [regenerateDisable, setRegenerateDisable] = useState(false);
  const { data } = useSelector((state) => state.applicationKit);
  const dispatch = useDispatch();

  const handleOptionClick = (option) => {
    setTextInput(option);
  };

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

  const handleSave = async () => {
    try {
      const postData = {
        appkitid: selectedCV?.application_kit_id,
        coverLetter: coverLetter,
      };
      await getAxios("patchCL", "patch", postData, false)
        .then((res) => {
          handleClose();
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
      selectedCV?.firstName + " " + selectedCV?.lastName,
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
      selectedCV?.firstName + " " + selectedCV?.lastName + "_cover_letter.pdf"
    );
  };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"; // Disable background scroll
    } else {
      document.body.style.overflow = "auto"; // Restore scrolling when closed
    }
  }, [isOpen]);

  return (
    //     <Transition.Root show={isOpen} as={Fragment}>
    //       <Dialog as="div" className="relative z-50" onClose={() => {}}>
    //         <div className="fixed inset-0 bg-gray-900 bg-opacity-50" />
    //         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    //           {/* <Dialog.Panel className="relative bg-white w-full max-w-4xl h-[90vh] rounded-lg shadow-xl flex flex-col"> */}
    //           <Dialog.Panel className="relative bg-white w-full max-w-4xl h-[90vh] rounded-lg shadow-xl flex flex-col overflow-hidden">
    //             {/* Header */}
    //             <div className="flex justify-between items-center bg-gray-100 p-4 border-b">
    //               <div className="flex space-x-3">
    //                 <button
    //                   onClick={handleDownloadPDF}
    //                   className="px-4 py-2 bg-primarybtn text-white rounded-lg"
    //                 >
    //                   Download PDF
    //                 </button>
    //                 <button
    //                   onClick={handleCopyText}
    //                   className="px-4 py-2 bg-purple-600 text-white rounded-lg"
    //                 >
    //                   Copy
    //                 </button>
    //               </div>
    //               <button
    //                 onClick={handleClose}
    //                 className="p-2 rounded-full hover:bg-gray-200"
    //               >
    //                 <XMarkIcon className="h-6 w-6 text-gray-700" />
    //               </button>
    //             </div>

    //             {/* Content (Takes most of the space) */}
    //             {/* <div
    //               className={
    //                 edit
    //                   ? "flex-1 p-6 overflow-auto no-scrollbar"
    //                   : "flex-1 p-6 overflow-auto"
    //               }
    //               id="cover-letter-content"
    //             > */}
    //             <div
    //               className="flex-1 p-6 overflow-y-auto no-scrollbar"
    //               id="cover-letter-content"
    //             >
    //               <h2 className="text-2xl font-bold text-gray-900 mb-2">
    //                 {selectedCV?.firstName + " " + selectedCV?.lastName}
    //               </h2>
    //               <p className="text-gray-600">
    //                 📞 {selectedCV?.phoneNumber} • 📧 {selectedCV?.email}
    //               </p>
    //               <hr className="my-4" />

    //               {/* Text Area (Increased height & scrollable) */}
    //               {!edit &&
    //                 selectedCV?.coverLetter?.map((paragraph, index) => (
    //                   <p
    //                     key={index}
    //                     dangerouslySetInnerHTML={{ __html: paragraph }}
    //                     className="mb-3"
    //                   />
    //                 ))}
    //               {/* <textarea
    //   className="w-full min-h-[150px] max-h-[60vh] p-3 resize-y outline-none focus:ring-0 overflow-y-auto"
    //   value={coverLetter.join("\n")}
    //   disabled={!edit}
    //   onChange={(e) => {
    //     setCoverLetter(e.target.value.split("\n"));
    //     setHasChanges(true);
    //   }}
    // /> */}

    //               {edit && (
    //                 <textarea
    //                   className="w-full p-3 resize-y outline-none focus:ring-0 overflow-auto"
    //                   style={{ minHeight: "50vh", maxHeight: "60vh" }}
    //                   value={coverLetter.join("\n")}
    //                   disabled={!edit}
    //                   onChange={(e) => {
    //                     setCoverLetter(e.target.value.split("\n"));
    //                     setHasChanges(true);
    //                   }}
    //                 />
    //               )}
    //             </div>

    //             {/* Footer (Editing Controls) */}
    //             {edit && (
    //               <div className="p-4 border-t bg-gray-50">
    //                 <div className="flex justify-between gap-2">
    //                   <input
    //                     type="text"
    //                     value={textInput}
    //                     onChange={(e) => setTextInput(e.target.value)}
    //                     placeholder="What would you like to change?"
    //                     className="w-full p-3 border rounded-lg h-9"
    //                     // disabled={!textInput}
    //                   />
    //                   <button
    //                     onClick={handleRegenerate}
    //                     disabled={regenerateDisable || !textInput}
    //                     className={`px-4 py-2 rounded-lg text-sm flex items-center justify-center gap-2
    //               ${
    //                 regenerateDisable
    //                   ? "bg-gray-400 cursor-not-allowed"
    //                   : "bg-purple-600 text-white"
    //               }`}
    //                   >
    //                     {regenerateDisable ? (
    //                       <>
    //                         <svg
    //                           className="animate-spin h-4 w-4 text-white"
    //                           viewBox="0 0 50 50"
    //                           fill="none"
    //                           xmlns="http://www.w3.org/2000/svg"
    //                         >
    //                           <circle
    //                             cx="25"
    //                             cy="25"
    //                             r="20"
    //                             stroke="currentColor"
    //                             strokeWidth="4"
    //                             fill="none"
    //                             className="opacity-25"
    //                           />
    //                           <path
    //                             fill="currentColor"
    //                             d="M25 5a20 20 0 0 1 20 20h-4a16 16 0 0 0-16-16V5z"
    //                             className="opacity-75"
    //                           />
    //                         </svg>
    //                         Processing...
    //                       </>
    //                     ) : (
    //                       "Regenerate"
    //                     )}
    //                   </button>
    //                 </div>

    //                 <div className="flex space-x-2 mt-3">
    //                   <button
    //                     disabled={regenerateDisable}
    //                     onClick={() => handleOptionClick("Make more formal")}
    //                     className="px-3 py-1 bg-gray-200 rounded-full text-sm"
    //                   >
    //                     Make more formal
    //                   </button>
    //                   {/* <button
    //                     onClick={() => handleOptionClick("Translate to Spanish")}
    //                     className="px-3 py-1 bg-gray-200 rounded-full text-sm"
    //                   >
    //                     Translate to Spanish
    //                   </button> */}
    //                   <button
    //                     disabled={regenerateDisable}
    //                     onClick={() => handleOptionClick("Make more catchy")}
    //                     className="px-3 py-1 bg-gray-200 rounded-full text-sm"
    //                   >
    //                     Make more catchy
    //                   </button>
    //                   <button
    //                     disabled={regenerateDisable}
    //                     onClick={() => handleOptionClick("Make it shorter")}
    //                     className="px-3 py-1 bg-gray-200 rounded-full text-sm"
    //                   >
    //                     Make it shorter
    //                   </button>
    //                 </div>
    //                 <div className="flex justify-end space-x-4 mt-4">
    //                   {hasChanges && (
    //                     <button
    //                       onClick={handleSave}
    //                       className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm"
    //                     >
    //                       Save
    //                     </button>
    //                   )}
    //                 </div>
    //               </div>
    //             )}
    //           </Dialog.Panel>
    //         </div>
    //       </Dialog>
    //     </Transition.Root>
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
              className="flex-1 p-6 overflow-y-auto no-scrollbar"
              id="cover-letter-content"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {selectedCV?.firstName + " " + selectedCV?.lastName}
              </h2>
              <p className="text-gray-600">
                📞 {selectedCV?.phoneNumber} • 📧 {selectedCV?.email}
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
                    className={`px-4 py-2 rounded-lg text-sm flex items-center justify-center gap-2 
                  ${
                    regenerateDisable
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-purple-600 text-white"
                  }`}
                  >
                    {regenerateDisable ? "Processing..." : "Regenerate"}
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
