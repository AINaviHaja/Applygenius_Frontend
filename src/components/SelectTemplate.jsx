import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState } from "react";
import { XMarkIcon, QuestionMarkCircleIcon } from "@heroicons/react/24/outline";

const templates = [
  {
    name: "Harvard",
    recommended: true,
    image: "/images/harvard-template.png",
    description:
      "A traditional and professional design suitable for all industries.",
  },
  {
    name: "Modern",
    image: "/images/modern-template.png",
    description: "A sleek and stylish layout for modern professionals.",
  },
  {
    name: "Simple",
    image: "/images/simple-template.png",
    description:
      "Minimalistic black-and-white design for a clean and professional look.",
  },
  {
    name: "Marco",
    image: "/images/marco-template.png",
    description:
      "Bold and structured, ideal for highlighting skills and experience.",
  },
  {
    name: "Fresh",
    image: "/images/fresh-template.png",
    description: "A fresh and contemporary design with clean typography.",
  },
];

export default function SelectTemplate({ isOpen, onClose }) {
  const [tooltip, setTooltip] = useState(null);

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog
        as="div"
        className="fixed inset-0 z-50 flex items-center justify-center"
        onClose={onClose}
      >
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="fixed inset-0 w-full min-h-screen flex flex-col bg-gray-100 overflow-y-auto px-12 py-8">
                <div className="absolute top-4 right-4">
                  <button
                    type="button"
                    className="rounded-md bg-gray-100 p-2 text-gray-600 hover:bg-gray-200 focus:outline-none"
                    onClick={onClose}
                  >
                    <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                  </button>
                </div>
                <div className="text-center">
                  <h2 className="text-3xl font-semibold">Choose a template</h2>
                  <p className="text-gray-500 text-sm mt-2 max-w-2xl mx-auto">
                    Our Resume templates are designed with one goal in mind: to
                    help job seekers successfully pass Applicant Tracking
                    Systems (ATS) screening and get in front of hiring managers.
                    These templates are proven to maximize your chances of
                    landing an interview.
                  </p>
                </div>
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 gap-20">
                  {templates.map((template, index) => (
                    <div
                      key={index}
                      className="flex flex-col items-center border rounded-xl shadow-md p-4 hover:shadow-lg transition relative bg-white"
                    >
                      <img
                        src={template.image}
                        alt={template.name}
                        className="w-full h-60 object-cover rounded"
                      />
                      <h3 className="mt-3 text-lg font-medium">
                        {template.name}
                      </h3>
                      {template.recommended && (
                        <span className="mt-1 text-xs bg-green-200 text-green-800 px-3 py-1 rounded-full">
                          Recommended
                        </span>
                      )}
                      <button
                        className="absolute bottom-2 left-1/2 transform -translate-x-1/2 p-1 text-gray-600 hover:text-black"
                        onMouseEnter={() => setTooltip(template.description)}
                        onMouseLeave={() => setTooltip(null)}
                      >
                        <QuestionMarkCircleIcon className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                </div>
                {tooltip && (
                  <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-sm px-4 py-2 rounded-md shadow-lg">
                    {tooltip}
                  </div>
                )}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
