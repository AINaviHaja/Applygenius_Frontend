import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowRightIcon, FileIcon, XIcon } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  setData,
  setError,
  setInitialPopup,
  setJobData,
  setJobError,
  setJobLoading,
  setLoading,
} from "../store/slices/applicationKitSlice";
import { getAxios } from "../../api/axiosInstance";
import ApplicationKitModal from "../components/ApplicationKitModal";
import Cookies from "js-cookie";
import { message } from "antd";
import { setUserProfileInfo } from "../store/slices/authSlice";
import {
  setInitCvFileType,
  setInitextractedCVText,
  setInitFile,
  setInitResumeType,
} from "../store/slices/resumeSlice";
import { setSubscriptionDetails } from "../store/slices/subscriptionSlice";

function CreateApplicationKit({
  isModal = false,
  onComplete = null,
  originalFile,
  setOriginalFile,
  userInfo,
  setUserInfo,
}) {
  const [jobDescription, setJobDescription] = useState("");
  const [jdFileType, setJdFileType] = useState("");
  const [selectedJdFile, setSelectedJdFile] = useState("");
  const [jobDescriptionType, setJobDescriptionType] = useState("text");
  const [showApplicationKit, setShowApplicationKit] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { initCvFileType, initextractedCVText, initFile, initResumeType } =
    useSelector((state) => state.resume);
  const userid = Cookies.get("userid");
  const { userProfileInfo } = useSelector((state) => state.auth);
  console.log(userProfileInfo, "check application kit");
  // This would typically come from the previous screen or context
  const resumeData = initFile || {
    name: "John Doe",
    title: "Software Engineer",
    fileName: "john_doe_resume.pdf",
  };
  // console.log(initFile?.name, "check init file");
  const handleClose = () => {
    navigate(-1); // Go back to previous page
  };

  const handleApplicationKitClose = () => {
    setShowApplicationKit(false);
    // dispatch(setShowModal(false));
    // handleRefresh();
  };

  const refreshJob = () => {
    dispatch(setJobData([])); // Clear previous data before new request
    dispatch(setJobLoading(true)); // Set loading true
    let data = JSON.stringify({
      userid: userid,
    });

    // Call API with GET method using query parameters
    getAxios("get-appkit", "post", data, false)
      .then((res) => {
        if (res?.length > 0 && Object.keys(res[0]).length > 0) {
          dispatch(setJobData(res));
          dispatch(setJobLoading(false));
        } else {
          dispatch(setJobLoading(false));
          // dispatch(setJobError(e?.message || "Something went wrong"));
        }
      })
      .catch((e) => {
        dispatch(setJobLoading(false));
        dispatch(setJobError(e?.message || "Something went wrong"));
        message.error("Error on getting application kit data");
      });
  };

  console.log(originalFile, "original file");
  const handleGenerate = async () => {
    if (!jobDescription.trim()) {
      message.warning("Please enter a job description");
      return;
    }

    setShowApplicationKit(true);
    dispatch(setLoading(true));

    try {
      // Create form data for API request
      const formData = new FormData();
      const checkResumeType =
        initResumeType == "resume" && initCvFileType == "pdf" ? "file" : "text";
      const checkJDType =
        jobDescriptionType == "upload" && jdFileType == "pdf" ? "file" : "text";
      const type =
        checkResumeType == "text" && checkJDType == "text"
          ? 1
          : checkResumeType == "file" && checkJDType == "text"
          ? 2
          : checkResumeType == "file" && checkJDType == "file"
          ? 3
          : 4;

      formData.append(
        "jobDescription",
        checkJDType == "file" ? selectedJdFile : jobDescription
      );
      formData.append(
        "cv",
        checkResumeType == "file"
          ? originalFile
          : // : initResumeType == 'linkedin'
            // ? linkedinURL
            initextractedCVText
      );
      formData.append("type", type);
      formData.append("userid", userid);
      getAxios("Cvengine-V2", "post", formData, true)
        .then((res) => {
          // setLoading(false);
          dispatch(setInitialPopup(true));
          getAxios("getprfile-v2", "post", { userid: userid }, false)
            .then((res) => {
              dispatch(setUserProfileInfo(res?.[0]?.Personal_info));
            })
            .catch((e) => {
              console.log(e);
            });
          setOriginalFile("");
          dispatch(setInitFile({}));
          // setUploadMethod("resume");
          dispatch(setInitResumeType(""));
          dispatch(setInitCvFileType(""));
          dispatch(setInitextractedCVText(""));

          // dispatch(setUserProfileInfo(userInfo));
          dispatch(
            setData({
              coverLetter: res?.[0]?.coverLetter,
              templates: res?.[0],
              application_kit_id: res?.[0]?.Application_id,
              followUp: res?.[0]?.followUp,
            })
          );
          // handleRefresh();
          refreshJob();
          getAxios("sub_user_details", "post", { userId: userid }, false)
            .then((res) => {
              dispatch(setSubscriptionDetails(res?.[0]));
            })
            .catch(console.log);
          onComplete();
        })
        .catch((e) => {
          setLoading(false);
          console.error("Generation error:", e);
          dispatch(setError(e.message));
          message.error("Error on generating tailored cv");
        });
      // Create a serializable version of the file data

      // const response = await api.post("cv-store", formData, {
      //   headers: { "Content-Type": "multipart/form-data" },
      // });
      // console.log(response?.data?.[0]?.message?.coverletter, "check response");
      // console.log(response?.data?.[0]?.message?.tailoredcv, "cover letter");
      // // console.log(
      // //   JSON.parse(response.data.message?.tailoredcv),
      // //   "tailored data"
      // // );
      // // Store only serializable data
      // dispatch(
      //   setData({
      //     coverLetter: response?.data?.[0]?.message?.coverletter,
      //     templates: response?.data?.[0]?.message?.tailoredcv,
      //     // followupEmail: response.data.followupEmail,
      //     fileInfo: fileData, // Store file metadata instead of the File object
      //   })
      // );
    } catch (err) {
      console.error("Generation error:", err);
      dispatch(setError(err.message));
      // dispatch(setData(null));
    }
  };

  // const handleGenerate = () => {
  //   if (!jobDescription.trim()) {
  //     alert("Please enter a job description");
  //     return;
  //   }

  //   if (isModal && onComplete) {
  //     onComplete();
  //   } else {
  //     // Navigate to the Applications page with the job description and resume data
  //     navigate("/applications", {
  //       state: {
  //         jobDescription,
  //         resumeData,
  //       },
  //     });
  //   }
  // };

  const modalContent = (
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8 z-10 max-h-[90vh] overflow-y-auto scrollbar-hide">
      <h1 className="text-2xl font-bold text-gray-900 text-center">
        Let’s Tailor Your Application for the Perfect Job!
      </h1>

      {/* Progress Steps */}
      {isModal && (
        <div className="flex items-center justify-center my-8">
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-semibold">
              ✓
            </div>
            <div className="text-sm font-medium text-gray-900 mt-2">
              Current Resume
            </div>
          </div>
          <div className="w-24 h-[1px] bg-gray-300 mx-2"></div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-semibold">
              ✓
            </div>
            <div className="text-sm font-medium text-gray-900 mt-2">
              Your Profile
            </div>
          </div>
          <div className="w-24 h-[1px] bg-gray-300 mx-2"></div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
              3
            </div>
            <div className="text-sm font-medium text-gray-900 mt-2">
              Your Tailored Application
            </div>
          </div>
        </div>
      )}

      {/* Resume Preview Section */}
      <div className="mt-8 border border-gray-200 rounded-lg p-4">
        <div className="flex items-start">
          <div className="bg-blue-100 p-3 rounded-lg">
            <FileIcon className="h-6 w-6 text-blue-600" />
          </div>
          <div className="ml-4">
            <h3 className="font-medium text-gray-900">Uploaded Resume</h3>
            <p className="text-sm text-gray-500 mt-1">{resumeData.name}</p>
            {/* <div className="mt-2 text-xs text-gray-500 flex items-center">
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
              Ready for tailoring
            </div> */}
          </div>
        </div>
      </div>

      {/* Job Description Input */}
      <div className="mt-6">
        <label
          htmlFor="jobDescription"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          Enter the job description so we can customize your application kit for
          a better match
        </label>
        <textarea
          id="jobDescription"
          rows={8}
          className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
          placeholder="Paste the job description or key job requirements here...
"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
        />
        <p className="mt-2 text-xs text-gray-500">
          A detailed job description helps our AI fine-tune your application for
          better results
        </p>
      </div>

      {/* Action Buttons */}
      <div className="mt-8 flex justify-between items-center">
        <button
          onClick={isModal ? null : handleClose}
          className="text-gray-600 hover:text-gray-900 font-medium"
          style={{ visibility: isModal ? "hidden" : "visible" }}
        >
          Close
        </button>

        <button
          onClick={handleGenerate}
          disabled={!jobDescription.trim()}
          className={`
            flex items-center px-6 py-3 rounded-lg font-medium
            ${
              jobDescription.trim()
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }
          `}
        >
          Generate My Tailored Application
          <ArrowRightIcon className="ml-2 h-5 w-5" />
        </button>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
        {modalContent}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-100 bg-opacity-75">
      {modalContent}
      {/* <ApplicationKitModal
        isOpen={showApplicationKit}
        onClose={handleApplicationKitClose}
      /> */}
    </div>
  );
}

export default CreateApplicationKit;
