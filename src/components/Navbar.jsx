import { Fragment, useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout, setUserProfileInfo } from "../store/slices/authSlice";
import { Menu, Transition } from "@headlessui/react";
import {
  BellIcon,
  MagnifyingGlassIcon,
  Bars3Icon,
  HomeIcon,
  DocumentTextIcon,
  BriefcaseIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  DocumentDuplicateIcon,
} from "@heroicons/react/24/outline";
import Cookies from "js-cookie";
import { getAxios } from "../../api/axiosInstance";

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { userProfileInfo } = useSelector((state) => state.auth);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigation = [
    { name: "Dashboard", href: "/", icon: HomeIcon, disabled: true },
    {
      name: "Application Kit",
      href: "/applications",
      icon: DocumentDuplicateIcon,
      disabled: false,
    },
    { name: "Resume", href: "/resume", icon: DocumentTextIcon, disabled: true },
    { name: "Jobs", href: "/jobs", icon: BriefcaseIcon, disabled: true },
    {
      name: "Settings",
      href: "/settings",
      icon: Cog6ToothIcon,
      disabled: false,
    },
    {
      name: "Settings",
      href: "/settings",
      icon: Cog6ToothIcon,
      disabled: false,
    },
  ];

  const userdetails =
    Cookies.get("userdetails") != undefined
      ? JSON.parse(Cookies.get("userdetails"))
      : "";
  const userid = Cookies.get("userid");
  useEffect(() => {
    if (Object.keys(userProfileInfo)?.length == 0) {
      getAxios("getprfile", "post", { userid: userid }, false)
        .then((res) => {
          Cookies.set("role", res?.[0]?.role);
          dispatch(setUserProfileInfo(res?.[0]));
        })
        .catch((e) => {
          console.log(e);
        });
    }
  }, []);

  console.log(userProfileInfo, "get user details");
  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">{/* Navigation Menu */}</div>

          <div className="flex items-center">
            {/* Search */}
            {/* <div className="hidden md:block">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="search"
                  placeholder="Search..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div> */}

            {/* Notifications */}
            {/* <button className="ml-4 p-2 text-gray-400 hover:text-gray-500">
              <BellIcon className="h-6 w-6" />
            </button> */}

            {/* Profile dropdown */}
            <Menu as="div" className="ml-3 relative">
              <Menu.Button className="flex items-center">
                <div className="h-8 w-8 rounded-full bg-indigo-50 flex items-center justify-center">
                  <span className="text-sm font-medium text-indigo-600">
                    {console.log(userdetails, "check user details")}
                    {userProfileInfo?.profile?.firstName
                      ?.charAt(0)
                      ?.toUpperCase() ||
                      userProfileInfo?.profile?.lastName
                        ?.charAt(0)
                        ?.toUpperCase() ||
                      ""}
                  </span>
                </div>
              </Menu.Button>

              <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                <Menu.Items className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <div className="p-4 border-b">
                    <p className="text-sm font-semibold text-gray-900">
                      {(userProfileInfo?.profile?.firstName || "") +
                        " " +
                        (userProfileInfo?.profile?.lastName || "")}
                    </p>
                    {/* <p className="text-xs text-gray-500 flex items-center">
                      <span className="h-2 w-2 bg-green-500 rounded-full mr-2"></span>
                      Active
                    </p> */}
                  </div>
                  <div className="py-1">
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={() => {
                            dispatch(logout());
                            navigate("/");
                          }}
                          className={`${
                            active ? "bg-gray-100" : ""
                          } flex items-center w-full text-left px-4 py-2 text-sm text-gray-700`}
                        >
                          <ArrowRightOnRectangleIcon className="h-5 w-5 mr-2 text-gray-500" />
                          Sign out
                        </button>
                      )}
                    </Menu.Item>
                  </div>
                </Menu.Items>
              </Transition>
            </Menu>

            {/* Mobile menu button */}
            <div className="flex items-center md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
              >
                <Bars3Icon className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <Transition
          show={isMenuOpen}
          enter="transition duration-100 ease-out"
          enterFrom="transform scale-95 opacity-0"
          enterTo="transform scale-100 opacity-100"
          leave="transition duration-75 ease-out"
          leaveFrom="transform scale-100 opacity-100"
          leaveTo="transform scale-95 opacity-0"
        >
          <div className="md:hidden">
            <div className="pt-2 pb-3 space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;

                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      if (!item.disabled) {
                        navigate(item.href);
                        setIsMenuOpen(false);
                      }
                    }}
                    disabled={true}
                    className={`group flex items-center w-full px-3 py-2 text-base font-medium rounded-md
        ${
          item.disabled
            ? "cursor-not-allowed text-gray-400 bg-gray-100 pointer-events-none"
            : isActive
            ? "bg-indigo-50 text-indigo-600"
            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
        }`}
                  >
                    <Icon
                      className={`mr-4 h-6 w-6 ${
                        item.disabled
                          ? "text-gray-300"
                          : isActive
                          ? "text-indigo-500"
                          : "text-gray-400"
                      }`}
                    />
                    {item.name}
                  </button>
                );
              })}
            </div>
          </div>
        </Transition>
      </div>
    </nav>
  );
}

export default Navbar;
