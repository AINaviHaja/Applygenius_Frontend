import { useEffect, useState } from "react";
import { Switch } from "@headlessui/react";
import { useDispatch, useSelector } from "react-redux";
import { getAxios } from "../../api/axiosInstance";
import Cookies from "js-cookie";
import { setUserProfileInfo } from "../store/slices/authSlice";
import ResumeList from "../components/Settings/ResumeList";

function Settings() {
  const { userProfileInfo } = useSelector((state) => state.auth);
  const userid = Cookies.get("userid");
  const dispatch = useDispatch();

  // useEffect(() => {
  //   // if (Object.keys(userProfileInfo)?.length == 0) {
  //   getAxios("getprfile", "post", { userid: userid }, false)
  //     .then((res) => {
  //       // console.log(res?.[0], "get user profile");
  //       Cookies.set("role", res?.[0]?.role);
  //       dispatch(setUserProfileInfo(res?.[0]));
  //     })
  //     .catch((e) => {
  //       console.log(e);
  //     });
  //   // }
  // }, []);

  // console.log(userProfileInfo, "userProfileInfo");
  const [formData, setFormData] = useState({
    jobTitle: userProfileInfo?.profile?.jobTitle,
    linkedIn: userProfileInfo?.profile?.linkedinProfile,
    phone: userProfileInfo?.profile?.phoneNumber,
    location: userProfileInfo?.location?.location,
    fullName:
      userProfileInfo?.profile?.firstName ||
      "" + " " + userProfileInfo?.profile?.lastName ||
      "",
  });

  useEffect(() => {
    setFormData({
      jobTitle: userProfileInfo?.profile?.jobTitle,
      linkedIn: userProfileInfo?.profile?.linkedinProfile,
      phone: userProfileInfo?.profile?.phoneNumber,
      location: userProfileInfo?.location?.location,
      fullName:
        (userProfileInfo?.profile?.firstName || "") +
        " " +
        (userProfileInfo?.profile?.lastName || ""),
    });
  }, [userProfileInfo]);
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleRemote = () => {
    setFormData((prev) => ({ ...prev, remote: !prev.remote }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // console.log("Form submitted:", formData);
  };

  return (
    <div className="py-10 bg-gray-100 min-h-screen mx-auto px-4 sm:px-6 lg:px-8">
      {/* <ResumeList /> */}

      <div className="flex justify-start items-start min-h-screen  bg-gray-100 px-4 py-4">
        <div className="w-full bg-white shadow-lg rounded-xl p-8">
          <h2 className="text-md font-semibold text-gray-800 mb-6 flex items-center ">
            <span className="mr-2">⚫</span> Profile Information
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Input Field Component */}
            {[
              {
                name: "jobTitle",
                placeholder:
                  "Enter the role you are applying for (e.g., Head of AI)",
              },
              {
                name: "linkedIn",
                placeholder:
                  "Paste your LinkedIn profile link (optional but recommended)",
              },
              {
                name: "phone",
                placeholder: "Enter your mobile number (for recruiter calls)",
              },
              {
                name: "location",
                placeholder: "Enter your city and country (e.g., London, UK)",
              },
              {
                name: "fullName",
                placeholder: "Enter your full name as shown on applications",
              },
            ].map((field) => (
              <div key={field.name}>
                <input
                  disabled
                  type="text"
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleInputChange}
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 shadow-sm"
                  placeholder={field.placeholder}
                />
              </div>
            ))}

            {/* Minimum Salary Field */}
            {/* <div className="relative">
              <input
                disabled
                type="number"
                name="minSalary"
                value={formData.minSalary}
                onChange={handleInputChange}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 shadow-sm pr-12"
                placeholder="Minimum Salary"
              />
              <span className="absolute right-4 top-3 text-gray-600 font-semibold">
                $
              </span>
            </div> */}

            {/* Experience Level Dropdown */}
            {/* <div>
              <select
                disabled
                name="experience"
                value={formData.experience}
                onChange={handleInputChange}
                className="w-full p-3 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-sm"
              >
                <option value="Entry">Entry</option>
                <option value="Mid">Mid</option>
                <option value="Senior">Senior</option>
              </select>
            </div> */}

            {/* Job Type Dropdown */}
            {/* <div>
              <select
                disabled
                name="jobType"
                value={formData.jobType}
                onChange={handleInputChange}
                className="w-full p-3 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-sm"
              >
                <option value="Full Time">Full Time</option>
                <option value="Part Time">Part Time</option>
                <option value="Contract">Contract</option>
              </select>
            </div> */}

            {/* Remote Toggle Switch */}
            {/* <div className="flex items-center space-x-3">
              <Switch
                checked={formData.remote}
                onChange={handleToggleRemote}
                className={`${
                  formData.remote ? "bg-purple-600" : "bg-gray-300"
                } relative inline-flex h-6 w-12 items-center rounded-full transition`}
              >
                <span
                  className={`${
                    formData.remote ? "translate-x-6" : "translate-x-1"
                  } inline-block h-4 w-4 transform bg-white rounded-full transition`}
                />
              </Switch>
              <span className="text-gray-700 text-lg">Remote</span>
            </div> */}

            {/* Save Changes Button */}
            {/* <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-3 text-white bg-gradient-to-r from-purple-600 to-indigo-500 rounded-full shadow-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                Save Changes
              </button>
            </div> */}
          </form>
        </div>
      </div>
    </div>
  );
}

export default Settings;
