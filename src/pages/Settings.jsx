// import { useState } from 'react';
// import { useSelector } from 'react-redux';
// import { Switch } from '@headlessui/react';
// import { CameraIcon, KeyIcon, ShieldCheckIcon, DevicePhoneMobileIcon } from '@heroicons/react/24/outline';

// function Settings() {
//   const user = useSelector((state) => state.auth.user);
//   const [formData, setFormData] = useState({
//     name: user?.name || 'Admin User',
//     email: user?.email || 'admin@example.com',
//     currentPassword: '',
//     newPassword: '',
//     confirmPassword: '',
//   });
//   const [notifications, setNotifications] = useState({
//     email: true,
//     push: false,
//   });
//   const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
//   const [isUploading, setIsUploading] = useState(false);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleImageUpload = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       setIsUploading(true);
//       // Simulate upload delay
//       setTimeout(() => {
//         setIsUploading(false);
//       }, 1500);
//     }
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     // Handle form submission
//     console.log('Form submitted:', formData);
//   };

//   const handleSignOutAll = () => {
//     // Handle sign out from all devices
//     console.log('Signing out from all devices');
//   };

//   return (
//     <div className="py-6">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <h1 className="text-2xl font-semibold text-gray-900 mb-8">Settings</h1>

//         <div className="grid grid-cols-1 gap-6">
//           {/* Profile Section */}
//           <div className="bg-white shadow rounded-lg overflow-hidden">
//             <div className="p-6">
//               <h2 className="text-lg font-medium text-gray-900 mb-4">Profile Information</h2>
//               <div className="flex items-center mb-6">
//                 <div className="relative">
//                   <div className="h-24 w-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
//                     {isUploading ? (
//                       <div className="animate-pulse flex items-center justify-center">
//                         <CameraIcon className="h-8 w-8 text-gray-400" />
//                       </div>
//                     ) : (
//                       <span className="text-2xl font-bold text-gray-600">
//                         {formData.name[0].toUpperCase()}
//                       </span>
//                     )}
//                   </div>
//                   <label
//                     htmlFor="profile-image"
//                     className="absolute bottom-0 right-0 bg-indigo-600 rounded-full p-2 cursor-pointer hover:bg-indigo-700"
//                   >
//                     <CameraIcon className="h-4 w-4 text-white" />
//                     <input
//                       type="file"
//                       id="profile-image"
//                       className="hidden"
//                       accept="image/*"
//                       onChange={handleImageUpload}
//                     />
//                   </label>
//                 </div>
//                 <div className="ml-6">
//                   <h3 className="text-lg font-medium text-gray-900">{formData.name}</h3>
//                   <p className="text-sm text-gray-500">{formData.email}</p>
//                 </div>
//               </div>

//               <form onSubmit={handleSubmit} className="space-y-4">
//                 <div>
//                   <label htmlFor="name" className="block text-sm font-medium text-gray-700">
//                     Name
//                   </label>
//                   <input
//                     type="text"
//                     name="name"
//                     id="name"
//                     value={formData.name}
//                     onChange={handleInputChange}
//                     className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
//                   />
//                 </div>
//                 <div>
//                   <label htmlFor="email" className="block text-sm font-medium text-gray-700">
//                     Email
//                   </label>
//                   <input
//                     type="email"
//                     name="email"
//                     id="email"
//                     value={formData.email}
//                     onChange={handleInputChange}
//                     className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
//                   />
//                 </div>
//               </form>
//             </div>
//           </div>

//           {/* Account Settings */}
//           <div className="bg-white shadow rounded-lg overflow-hidden">
//             <div className="p-6">
//               <h2 className="text-lg font-medium text-gray-900 mb-4">Account Settings</h2>
//               <div className="space-y-4">
//                 <div className="flex items-center justify-between">
//                   <div className="flex items-center space-x-2">
//                     <DevicePhoneMobileIcon className="h-5 w-5 text-gray-400" />
//                     <span className="text-sm font-medium text-gray-700">Email Notifications</span>
//                   </div>
//                   <Switch
//                     checked={notifications.email}
//                     onChange={(checked) => setNotifications((prev) => ({ ...prev, email: checked }))}
//                     className={`${
//                       notifications.email ? 'bg-indigo-600' : 'bg-gray-200'
//                     } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2`}
//                   >
//                     <span
//                       className={`${
//                         notifications.email ? 'translate-x-6' : 'translate-x-1'
//                       } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
//                     />
//                   </Switch>
//                 </div>

//                 <div className="flex items-center justify-between">
//                   <div className="flex items-center space-x-2">
//                     <DevicePhoneMobileIcon className="h-5 w-5 text-gray-400" />
//                     <span className="text-sm font-medium text-gray-700">Push Notifications</span>
//                   </div>
//                   <Switch
//                     checked={notifications.push}
//                     onChange={(checked) => setNotifications((prev) => ({ ...prev, push: checked }))}
//                     className={`${
//                       notifications.push ? 'bg-indigo-600' : 'bg-gray-200'
//                     } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2`}
//                   >
//                     <span
//                       className={`${
//                         notifications.push ? 'translate-x-6' : 'translate-x-1'
//                       } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
//                     />
//                   </Switch>
//                 </div>

//                 <div className="pt-4">
//                   <h3 className="text-sm font-medium text-gray-700 mb-4 flex items-center">
//                     <KeyIcon className="h-5 w-5 text-gray-400 mr-2" />
//                     Change Password
//                   </h3>
//                   <form className="space-y-4">
//                     <div>
//                       <label htmlFor="current-password" className="block text-sm font-medium text-gray-700">
//                         Current Password
//                       </label>
//                       <input
//                         type="password"
//                         name="currentPassword"
//                         id="current-password"
//                         value={formData.currentPassword}
//                         onChange={handleInputChange}
//                         className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
//                       />
//                     </div>
//                     <div>
//                       <label htmlFor="new-password" className="block text-sm font-medium text-gray-700">
//                         New Password
//                       </label>
//                       <input
//                         type="password"
//                         name="newPassword"
//                         id="new-password"
//                         value={formData.newPassword}
//                         onChange={handleInputChange}
//                         className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
//                       />
//                     </div>
//                     <div>
//                       <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700">
//                         Confirm New Password
//                       </label>
//                       <input
//                         type="password"
//                         name="confirmPassword"
//                         id="confirm-password"
//                         value={formData.confirmPassword}
//                         onChange={handleInputChange}
//                         className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
//                       />
//                     </div>
//                   </form>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Security & Privacy */}
//           <div className="bg-white shadow rounded-lg overflow-hidden">
//             <div className="p-6">
//               <h2 className="text-lg font-medium text-gray-900 mb-4">Security & Privacy</h2>
//               <div className="space-y-6">
//                 <div>
//                   <p className="text-sm text-gray-500">
//                     Last login: {new Date().toLocaleString()}
//                   </p>
//                   <p className="text-sm text-gray-500">
//                     IP Address: 192.168.1.1
//                   </p>
//                 </div>

//                 <div className="flex items-center justify-between">
//                   <div className="flex items-center space-x-2">
//                     <ShieldCheckIcon className="h-5 w-5 text-gray-400" />
//                     <span className="text-sm font-medium text-gray-700">Two-Factor Authentication</span>
//                   </div>
//                   <Switch
//                     checked={twoFactorEnabled}
//                     onChange={setTwoFactorEnabled}
//                     className={`${
//                       twoFactorEnabled ? 'bg-indigo-600' : 'bg-gray-200'
//                     } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2`}
//                   >
//                     <span
//                       className={`${
//                         twoFactorEnabled ? 'translate-x-6' : 'translate-x-1'
//                       } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
//                     />
//                   </Switch>
//                 </div>

//                 <button
//                   onClick={handleSignOutAll}
//                   className="w-full px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
//                 >
//                   Sign Out from All Devices
//                 </button>
//               </div>
//             </div>
//           </div>

//           {/* Action Buttons */}
//           <div className="flex justify-end space-x-4">
//             <button
//               type="button"
//               className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               onClick={handleSubmit}
//               className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//             >
//               Save Changes
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Settings;

import { useEffect, useState } from "react";
import { Switch } from "@headlessui/react";
import { useDispatch, useSelector } from "react-redux";
import { getAxios } from "../../api/axiosInstance";
import Cookies from "js-cookie";
import { setUserProfileInfo } from "../store/slices/authSlice";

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
    minSalary: userProfileInfo?.profile?.minSalary || "",
    experience: "Entry",
    jobType: "",
    remote: true,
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
      minSalary: userProfileInfo?.profile?.minSalary || "",
      experience: userProfileInfo?.profile?.experienceLevel,
      jobType: userProfileInfo?.profile?.jobType,
      remote: true,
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
    <div className="flex justify-start items-start min-h-screen  bg-gray-100 px-4 py-4">
      <div className="w-full bg-white shadow-lg rounded-xl p-8">
        <h2 className="text-md font-semibold text-gray-800 mb-6 flex items-center ">
          <span className="mr-2">⚫</span> Profile Information
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Input Field Component */}
          {[
            { name: "jobTitle", placeholder: "Job Title" },
            { name: "linkedIn", placeholder: "LinkedIn URL" },
            { name: "phone", placeholder: "Phone Number" },
            { name: "location", placeholder: "Location/City" },
            { name: "fullName", placeholder: "Full Name" },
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
          <div className="relative">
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
          </div>

          {/* Experience Level Dropdown */}
          <div>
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
          </div>

          {/* Job Type Dropdown */}
          <div>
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
          </div>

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
  );
}

export default Settings;
