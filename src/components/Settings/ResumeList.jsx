import { useState, Fragment, useEffect } from "react";
import { SparklesIcon, Trash } from "lucide-react";
import {
  FileOutlined,
  LoadingOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { Dialog, Transition } from "@headlessui/react";
import { message } from "antd";
import { getAxios } from "../../../api/axiosInstance";
import Cookies from "js-cookie";
import { useSelector } from "react-redux";

function ResumeList() {
  const [resumes, setResumes] = useState([]);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const userid = Cookies.get("userid");
  const { userProfileInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getAxios(
        "getprfile-v2",
        "post",
        { userid },
        false
      );
      // if (response && Array.isArray(response)) {
      //   setResumes(
      //     response.map((resume) => ({
      //       name: resume.name || "Untitled Resume",
      //       isPrimary: resume.isPrimary || false,
      //       id: resume.id,
      //       createdAt: resume.createdAt,
      //     }))
      //   );
      // }
      const data = response?.[0]|| [];
      console.log(data,"test-222")
        setResumes(
          data.ALL_CV.map((resume) => ({
            name: resume.firstName + "" + resume.lastName || "Untitled Resume",
            isPrimary: resume.isPrimary || false,
            id: resume._id,
          }))
        );
    } catch (err) {
      setError("Failed to fetch resumes. Please try again later.");
      message.error("Error loading resumes");
    } finally {
      setIsLoading(false);
    }
  };

  const makePrimary = async (resume) => { console.log(resume,"test2333")
    try {
      await getAxios(
        "setPrimary-v2",
        "patch",
        {
          userid,
          Cv_id: resume.id,
        },
        false
      );


      // setResumes((prev) =>
      //   prev.map((resumes, i) => ({
      //     ...resumes,
      //     isPrimary: i === resume.id,
      //   }))
      // );
      message.success("Primary resume updated successfully");
      fetchResumes();
    } catch (err) {
      message.error("Failed to update primary resume");
    }
  };

  // const deleteResume = async (index) => {
  //   try {
  //     await getAxios(
  //       "delete-resume",
  //       "delete",
  //       {
  //         userid,
  //         resumeId: resumes[index].id,
  //       },
  //       false
  //     );

  //     setResumes((prev) => prev.filter((_, i) => i !== index));
  //     message.success("Resume deleted successfully");
  //   } catch (err) {
  //     message.error("Failed to delete resume");
  //   }
  // };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        message.error("File size must be less than 2MB");
        return;
      }
      if (
        ![".pdf", ".docx"].includes(
          file.name.substring(file.name.lastIndexOf(".")).toLowerCase()
        )
      ) {
        message.error("Only PDF and DOCX files are allowed");
        return;
      }
      setSelectedFile(file);
      handleUpload(file);
    }
  };

  const handleUpload = async (file) => {
    setIsUploading(true);
    setUploadError(null);
    setUploadProgress(0);

    // const formData = new FormData();
    // formData.append("resume", file);
    // formData.append("userid", userid);
// Process file upload

const formData = new FormData();
// const type = initCvFileType == "pdf" ? 2 : 1;

formData.append(
  "cv",file
  // initCvFileType == "pdf" ? initFile : initextractedCVText
);
formData.append("type", 2);
formData.append("userid", userid);
formData.append("new", false);

// setIsLoading(true);
    try {

      await getAxios("profile-store-v2", "post", formData, true)
     .then((response) => {
      fetchResumes(); 
      setUploadModalOpen(false);
      setIsUploading(false);
      setSelectedFile(null);
      // setUploadProgress(0);
      message.success("Resume uploaded successfully");
            })
            .catch((e) => console.log(e));
      // clearInterval(interval);
      // setUploadProgress(100);
      // setTimeout(() => {
      //   setUploadModalOpen(false);
      //   setIsUploading(false);
      //   setSelectedFile(null);
      //   setUploadProgress(0);
      // }, 500);
    } catch (error) {
      setUploadError("Failed to upload resume. Please try again.");
      message.error("Failed to upload resume");
      setIsUploading(false);
    }
  };

  const retryUpload = () => {
    if (selectedFile) {
      handleUpload(selectedFile);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center min-h-[200px]">
          <LoadingOutlined className="text-4xl text-primarybtn" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center min-h-[200px] text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={fetchResumes}
            className="px-4 py-2 bg-primarybtn text-white rounded-lg hover:bg-primarybtn/90"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
      <h2 className="text-md font-semibold text-gray-800 mb-2 flex items-center">
          <FileOutlined className="mr-2 text-gray-800 text-lg" />{" "}
          Base Resumes
        </h2>
      </div>
      <hr className="border-t border-gray-300 mb-6" />
      {resumes.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">
            No resumes found. Upload your first resume to get started!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:gap-6">
          {resumes.map((resume, index) => (
            <div
              key={index}
              // className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 sm:p-5 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 space-y-3 sm:space-y-0"
              className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 sm:p-5 bg-[#f8f8f8] rounded-xl shadow-sm"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
                <span className="text-base sm:text-md text-gray-900 font-medium break-all">
                  {resume.name}
                </span>
                {resume.isPrimary && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primarybtn text-white">
                    Primary
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-4 w-full sm:w-auto justify-start sm:justify-end mt-3 sm:mt-0">
                {!resume.isPrimary && (
                  <button
                    onClick={() => makePrimary(resume)}
                    className="text-sm font-medium text-gray-700 hover:text-primarybtn transition-colors duration-200 whitespace-nowrap"
                  >
                    Mark Primary
                  </button>
                )}
                {/* <button
                  onClick={() => deleteResume(index)}
                  className="inline-flex items-center justify-center p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors duration-200"
                >
                  <Trash size={18} />
                </button> */}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          onClick={() => setUploadModalOpen(true)}
          className="px-6 py-3 text-white bg-primarybtn rounded-full shadow-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          + Add New Resume
        </button>
      </div>

      {/* Upload Modal */}
      <Transition.Root show={uploadModalOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => !isUploading && setUploadModalOpen(false)}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
          </Transition.Child>

          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative transform overflow-hidden rounded-2xl bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all w-full max-w-lg mx-4 sm:p-6">
                  <div>
                    {!isUploading &&
                    <div className="text-center">
                      <Dialog.Title
                        as="h3"
                        className="text-xl font-semibold leading-6 text-gray-900 mb-2"
                      >
                        Add a new base resume
                      </Dialog.Title>
                      <p className="text-sm text-gray-500 px-4">
                        When generating a new resume, you can use the primary
                        base resume or select from the list.
                      </p>
                    </div>
 }
                    {isUploading ? (
                     <div className="flex flex-col items-center">
                     <div className="relative flex items-center justify-center mb-4">
                       <SparklesIcon className="w-10 h-10 text-primarybtn animate-blink" />
                     </div>
   
                     <h3 className="text-xl font-semibold pb-4 text-black">
                       Processing Your Application...
                     </h3>
                     <p className="mt-2 text-black text-sm">
                       Our AI is crafting the perfect resume for you.{" "}
                       <br />
                       Hang tight, this takes about <b>few seconds!</b>
                     </p>
                   </div>
                    ) : (
                      <div className="mt-8 px-4">
                        <label className="block text-center">
                          <span className="sr-only">Choose file</span>
                          <input
                            type="file"
                            className="hidden"
                            accept=".pdf,.docx"
                            onChange={handleFileSelect}
                          />
                          {/* <div className="mt-2 flex justify-center rounded-xl border-2 border-dashed border-gray-300 px-6 py-10 hover:border-primarybtn transition-colors duration-200 cursor-pointer"> */}
                          <div className="mt-2 flex flex-col items-center justify-center rounded-lg bg-[#0C98EE] text-white px-6 py-10">
                       <FileOutlined  className="text-4xl mb-4" /> {/* Large upload icon */}
                       <p className="text-lg font-semibold">Upload Your Resume</p>
                       <p className="text-xs">PDF or DOCX up to 2MB</p>
                       </div>
                        </label>
                      </div>
                    )}
                  </div>
                  {!isUploading && (
                    <div className="mt-6 flex justify-end">
                      <button
                        onClick={() => setUploadModalOpen(false)}
                        className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors duration-200"
                      >
                        Close
                      </button>
                    </div>
                  )}
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
    </div>
  );
}

export default ResumeList;
