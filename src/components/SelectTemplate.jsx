import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState } from "react";
import { XMarkIcon, QuestionMarkCircleIcon } from "@heroicons/react/24/outline";
import { message, Tooltip } from "antd";
import { setTemplateName } from "../store/slices/resumeSlice";
import { useDispatch } from "react-redux";
import { getAxios } from "../../api/axiosInstance";

const templates = [
  {
    name: "Harvard",
    recommended: true,
    image: "/templates/template_images/Harvard.jpg",
    description:
      "Harvard inspired template, increases your chance of getting job by showing information densely",
    fileName: "",
  },
  {
    name: "Basic",
    image: "/templates/template_images/Basic.png",
    description:
      "A bold, modern template with strong red accents, perfect for corporate and leadership roles to enhance visibility and credibility.",
    fileName: "Basic",
  },
  {
    name: "Modern",
    image: "/templates/template_images/Basic_Modern.png",
    description:
      "A clean and elegant modern template with a minimalist design, perfect for professionals and managers seeking a sophisticated look.",
    fileName: "Modern",
  },
  {
    name: "Bold",
    image: "/templates/template_images/Basic_Bold.png",
    description:
      "Bold and structured, ideal for highlighting skills and experience.",
    fileName: "Bold",
  },
];

export default function SelectTemplate({
  isOpen,
  onClose,
  fetchTemplate,
  handleChange,
  resumeData,
}) {
  const dispatch = useDispatch();
  const [tooltip, setTooltip] = useState(null);
  const handleTemplateClick = (e, template) => {
    // console.log("Template Clicked:", template);
    // Perform an action, such as opening a modal, navigating, etc.
    // alert(`You clicked on ${template.name}`);
    e.preventDefault();
    // dispatch(setTemplateName(template?.fileName));
    const patchdata = { ...resumeData, templatename: template?.fileName };
    getAxios("patchcv", "patch", patchdata, false)
      .then((res) => {
        message.success("Template updated successfully");
        fetchTemplate(template?.name);
        handleChange("templatename", template?.fileName);
        onClose();
      })
      .catch((e) => {
        // console.log(e);
        message.error("Error while saving");
      });
  };
  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog
        as="div"
        className="fixed inset-0 z-50 flex items-center justify-center"
        onClose={onClose}
      >
        <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" />
        <div className="fixed inset-0 z-10 overflow-y-auto p-6">
          <div className="flex min-h-full items-center justify-center text-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="fixed inset-0 w-full min-h-screen flex flex-col bg-white overflow-y-auto px-12 py-10 text-left shadow-xl transition-all sm:p-16">
                <div className="absolute top-6 right-6">
                  <button
                    type="button"
                    className="rounded-md bg-white text-gray-600 hover:bg-gray-300 focus:outline-none"
                    onClick={onClose}
                  >
                    <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                  </button>
                </div>
                <div className="text-center">
                  <h2 className="text-3xl font-bold">Choose a template</h2>
                  <p className="text-black text-md mt-3 max-w-2xl mx-auto">
                    Our Resume templates are designed with one goal in mind: to
                    help job seekers successfully pass Applicant Tracking
                    Systems (ATS) screening and get in front of hiring managers.
                    These templates are proven to maximize your chances of
                    landing an interview.
                  </p>
                </div>

                <div className="mt-10 grid grid-cols-1 md:grid-cols-4 gap-10 px-6">
                  {templates.map((template, index) => (
                    <div
                      key={index}
                      className="relative flex flex-col items-center rounded-lg p-6 bg-white w-full group cursor-pointer"
                      onClick={(e) => handleTemplateClick(e, template)}
                    >
                      <div className="relative flex flex-col items-center rounded-lg p-6 w-full hover:bg-gray-300 group">
                        {/* Template Image */}
                        <img
                          src={template.image}
                          alt={template.name}
                          className="w-full h-full object-cover rounded-md shadow-lg transition-none bg-white"
                        />

                        {/* Template Name with Recommended Badge */}
                        <div className="mt-3 flex items-center gap-2">
                          <h3 className="text-lg font-semibold">
                            {template.name}
                          </h3>
                          {template.recommended && (
                            <span className="text-xs bg-green-200 text-green-800 px-3 py-1 rounded-full font-semibold">
                              Recommended
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Tooltip Icon */}
                      <div className="relative mt-4">
                        <Tooltip
                          title={template.description}
                          placement="top"
                          color="#1f2937"
                        >
                          <button className="bg-gray-100 p-2 rounded-full hover:bg-gray-300 transition-all">
                            <QuestionMarkCircleIcon className="h-6 w-6 text-black" />
                          </button>
                        </Tooltip>
                      </div>
                    </div>
                  ))}
                </div>

                {tooltip && (
                  <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 bg-gray-900 text-black text-sm px-4 py-2 rounded-md shadow-lg">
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
