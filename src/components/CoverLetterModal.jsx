import { Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

const CoverLetterModal = ({ isOpen, onClose, selectedCV }) => {
  // Function to download cover letter as a PDF
  const handleDownloadPDF = async () => {
    const element = document.getElementById("cover-letter-content");
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const imgWidth = 190; // Adjust width
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 10, 10, imgWidth, imgHeight);
    pdf.save("cover_letter.pdf");
  };

  // Function to copy cover letter text to clipboard
  const handleCopyText = () => {
    const text = selectedCV?.coverLetter?.replace(/<\/?[^>]+(>|$)/g, ""); // Remove HTML tags
    navigator.clipboard.writeText(text);
    alert("Cover letter copied to clipboard!"); // Notify user
  };
  return (
    <Transition show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        {/* Overlay */}
        <Transition.Child
          as={Fragment}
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
            <Dialog.Panel className="relative bg-white w-full max-w-2xl h-[90vh] rounded-lg shadow-xl overflow-y-auto">
              <div className="flex justify-between items-center px-6 py-4 border-b bg-gray-100">
                <h2 className="text-xl font-bold text-gray-900">
                  Cover Letter
                </h2>
                <div className="flex space-x-3">
                  <button
                    onClick={handleDownloadPDF}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-md"
                  >
                    Download PDF
                  </button>
                  <button
                    onClick={handleCopyText}
                    className="bg-gray-300 text-gray-900 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-400"
                  >
                    Copy
                  </button>
                  <button
                    onClick={onClose}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div
                id="cover-letter-content"
                className="p-6 text-gray-800 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: selectedCV?.coverLetter }}
              />
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition>
  );
};

export default CoverLetterModal;
