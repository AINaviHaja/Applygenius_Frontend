import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAxios } from "../../api/axiosInstance";
import Cookies from "js-cookie";
import { setUserProfileInfo } from "../store/slices/authSlice";
import { message } from "antd";
import Navbar from "../components/Navbar"; // Add Navbar import
import ResumeList from "../components/Settings/ResumeList";
import { UserOutlined } from "@ant-design/icons";

<h2 className="text-md font-semibold text-gray-800 mb-6 flex items-center">
  <UserOutlined className="mr-2 text-gray-800 text-lg" /> Profile Information
</h2>

function Settings() {
  const { userProfileInfo } = useSelector((state) => state.auth);
  const userid = Cookies.get("userid");
  const [submitDisable, setSubmitDisable] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!userProfileInfo || Object.keys(userProfileInfo)?.length === 0) {
      getAxios("getprfile", "post", { userid }, false)
        .then((res) => {
          Cookies.set("role", res?.[0]?.role);
          dispatch(setUserProfileInfo(res?.[0]));
        })
        .catch((e) => console.log(e));
    }
  }, [dispatch, userid, userProfileInfo]);

  const [formData, setFormData] = useState({
    fullName: `${userProfileInfo?.profile?.firstName || ""} ${
      userProfileInfo?.profile?.lastName || ""
    }`.trim(),
    jobTitle: userProfileInfo?.profile?.jobTitle || "",
    linkedIn: userProfileInfo?.profile?.linkedinProfile || "",
    phone: userProfileInfo?.profile?.phoneNumber || "",
    location: userProfileInfo?.profile?.location || "",
  });

  useEffect(() => {
    setFormData({
      fullName: `${userProfileInfo?.profile?.firstName || ""} ${
        userProfileInfo?.profile?.lastName || ""
      }`.trim(),
      jobTitle: userProfileInfo?.profile?.jobTitle || "",
      linkedIn: userProfileInfo?.profile?.linkedinProfile || "",
      phone: userProfileInfo?.profile?.phoneNumber || "",
      location: userProfileInfo?.profile?.location || "",
    });
  }, [userProfileInfo]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    setSubmitDisable(true);
    e.preventDefault();
    const postData = {
      userid: userid,
      profile: {
        firstName: formData?.fullName?.split(" ")?.[0],
        lastName: formData?.fullName?.split(" ")?.[1],
        jobTitle: formData?.jobTitle,
        phoneNumber: formData?.phone,
        linkedinProfile: formData?.linkedIn,
        location: formData?.location,
      },
    };
    getAxios("updateprofile-v2", "patch", postData, false)
      .then((res) => {
        setSubmitDisable(false);
        console.log(res?.[0], "updated profile data");
        dispatch(setUserProfileInfo(res?.[0]));
        message.success("Profile data updated successfully");
      })
      .catch((e) => {
        setSubmitDisable(false);
        message.error("Error on updating job profile");
      });
  };

  return (
    <>
      {/* <Navbar /> Add Navbar component */}

      {/* <div className="py-10 bg-gray-100 min-h-screen mx-auto px-10 sm:px-6 lg:px-8">
        <ResumeList />
        <div className="flex justify-start items-start min-h-screen bg-gray-100 px-4 py-4">
          <div className="w-full bg-white shadow-lg rounded-xl p-8">
          <h2 className="text-md font-semibold text-gray-800 mb-6 flex items-center">
          <UserOutlined className="mr-2 text-gray-800 text-lg" /> Profile Information
           </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              {[
                {
                  name: "fullName",
                  label: "Your Full Name",
                  placeholder: "Enter your full name as shown on applications",
                },
                {
                  name: "jobTitle",
                  label: "Target Job Title",
                  placeholder:
                    "Enter the role you are applying for (e.g., Head of AI)",
                },
                {
                  name: "linkedIn",
                  label: "LinkedIn Profile",
                  placeholder:
                    "Paste your LinkedIn profile link (optional but recommended)",
                },
                {
                  name: "phone",
                  label: "Primary Contact Number",
                  placeholder: "Enter your mobile number (for recruiter calls)",
                },
                {
                  name: "location",
                  label: "City & Country",
                  placeholder: "Enter your city and country (e.g., London, UK)",
                },
              ].map((field) => (
                <div key={field.name}>
                  <label className="block text-gray-700 font-medium mb-1">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 shadow-sm"
                    placeholder={field.placeholder}
                  />
                </div>
              ))}

              <div className="flex justify-end">
                <button
                  disabled={submitDisable}
                  type="submit"
                  className="px-6 py-3 text-white bg-primarybtn rounded-full shadow-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {submitDisable ? "Storing ..." : "Save & Proceed"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div> */}
     <div className="py-10 bg-gray-100 min-h-screen mx-auto px-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6">
    {/* Resume List Section */}
    <div className="bg-white shadow-lg rounded-xl p-8">
      <ResumeList />
    </div>

    {/* Profile Information Section */}
    <div className="bg-white shadow-lg rounded-xl p-8">
      <h2 className="text-md font-semibold text-gray-800 mb-6 flex items-center">
        <UserOutlined className="mr-2 text-gray-800 text-lg" /> Profile Information
      </h2>
      <hr className="border-t border-gray-300 mb-4" />
      <form onSubmit={handleSubmit} className="space-y-5">
        {[
          {
            name: "fullName",
            label: "Your Full Name",
            placeholder: "Enter your full name as shown on applications",
          },
          {
            name: "jobTitle",
            label: "Target Job Title",
            placeholder: "Enter the role you are applying for (e.g., Head of AI)",
          },
          {
            name: "linkedIn",
            label: "LinkedIn Profile",
            placeholder: "Paste your LinkedIn profile link (optional but recommended)",
          },
          {
            name: "phone",
            label: "Primary Contact Number",
            placeholder: "Enter your mobile number (for recruiter calls)",
          },
          {
            name: "location",
            label: "City & Country",
            placeholder: "Enter your city and country (e.g., London, UK)",
          },
        ].map((field) => (
          <div key={field.name}>
            <label className="block text-gray-700 font-medium mb-1">
              {field.label}
            </label>
            <input
              type="text"
              name={field.name}
              value={formData[field.name]}
              onChange={handleInputChange}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 shadow-sm"
              placeholder={field.placeholder}
            />
          </div>
        ))}

        <div className="flex justify-end">
          <button
            disabled={submitDisable}
            type="submit"
            className="px-6 py-3 text-white bg-primarybtn rounded-full shadow-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            {submitDisable ? "Storing ..." : "Save & Proceed"}
          </button>
        </div>
      </form>
    </div>
  </div>
</div>


    </>
  );
}

export default Settings;
