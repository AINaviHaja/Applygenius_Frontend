import { Fragment, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import {
  DocumentArrowDownIcon,
  ClipboardIcon,
  ArrowPathIcon,
  InformationCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

const CoverLetterModal = ({ isOpen, onClose, selectedCV }) => {
  const [coverLetter, setCoverLetter] = useState(selectedCV?.coverLetter || "");

  // Function to download cover letter as a PDF
  const handleDownloadPDF = async () => {
    const element = document.getElementById("cover-letter-content");
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const imgWidth = 190;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 10, 10, imgWidth, imgHeight);
    pdf.save("cover_letter.pdf");
  };

  // Function to copy cover letter text to clipboard
  const handleCopyText = () => {
    const text = selectedCV?.coverLetter
      ?.map((p) => p.replace(/<[^>]+>/g, ""))
      .join("\n\n"); // Remove HTML tags
    navigator.clipboard.writeText(text);
    alert("Cover letter copied to clipboard!");
  };

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        {/* Overlay */}
        <Transition.Child
          as="div"
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <Dialog.Panel className="relative bg-white w-full max-w-3xl h-[90vh] rounded-lg shadow-xl overflow-hidden">
              {/* Header */}
              <div className="flex justify-between items-center bg-gray-100 p-4 border-b">
                <div className="flex space-x-3">
                  <button
                    onClick={handleDownloadPDF}
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                  >
                    <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                    Download PDF
                  </button>
                  <button
                    onClick={handleCopyText}
                    className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700"
                  >
                    <ClipboardIcon className="h-5 w-5 mr-2" />
                    Copy
                  </button>
                </div>
                {/* <button className="text-gray-500 hover:text-gray-700">
                  <InformationCircleIcon className="h-5 w-5" />
                </button> */}
              </div>

              {/* Cover Letter Content */}
              <div
                className="p-6 overflow-y-auto max-h-[65vh]"
                id="cover-letter-content"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {selectedCV?.firstName + " " + selectedCV?.lastName}
                </h2>
                <p className="text-gray-600 flex items-center space-x-2">
                  📞 {selectedCV?.phoneNumber} • 📧 {selectedCV?.email}
                </p>
                <hr className="my-4" />
                {selectedCV?.coverLetter?.map((paragraph, index) => (
                  <p
                    key={index}
                    dangerouslySetInnerHTML={{ __html: paragraph }}
                    className="mb-3"
                  />
                ))}
              </div>

              {/* Editing Options */}
              {/* <div className="p-4 border-t bg-gray-50">
                <input
                  type="text"
                  placeholder="What would you like to change?"
                  className="w-full p-3 border rounded-lg text-sm focus:ring-indigo-500 focus:border-indigo-500"
                />
                <div className="flex space-x-2 mt-3">
                  <button className="px-3 py-1 bg-gray-200 rounded-full text-sm hover:bg-gray-300">
                    Make more formal
                  </button>
                  <button className="px-3 py-1 bg-gray-200 rounded-full text-sm hover:bg-gray-300">
                    Translate to Spanish
                  </button>
                  <button className="px-3 py-1 bg-gray-200 rounded-full text-sm hover:bg-gray-300">
                    Make more catchy
                  </button>
                  <button className="px-3 py-1 bg-gray-200 rounded-full text-sm hover:bg-gray-300">
                    Make it shorter
                  </button>
                </div>
              </div> */}

              {/* Regenerate Button */}
              {/* <div className="p-4 bg-white flex justify-end">
                <button className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700">
                  <ArrowPathIcon className="h-5 w-5 mr-2" />
                  Regenerate
                </button>
              </div> */}

              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default CoverLetterModal;
