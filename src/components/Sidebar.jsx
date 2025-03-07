import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../store/slices/authSlice";
import {
  HomeIcon,
  DocumentTextIcon,
  BriefcaseIcon,
  Cog6ToothIcon,
  ArrowLeftOnRectangleIcon,
  DocumentDuplicateIcon,
} from "@heroicons/react/24/outline";
import { Target } from "lucide-react";

function Sidebar({ open, setOpen }) {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const navigation = [
    { name: "Dashboard", href: "/", icon: HomeIcon, disabled: true },
    {
      name: "Application Kit",
      href: "/applications",
      icon: DocumentDuplicateIcon,
    },
    { name: "Resume", href: "/resume", icon: DocumentTextIcon, disabled: true },
    { name: "Jobs", href: "/jobs", icon: BriefcaseIcon, disabled: true },
    { name: "Settings", href: "/settings", icon: Cog6ToothIcon },
  ];

  return (
    <div className={`h-screen  ${open ? "block" : "hidden"} md:block `}>
      <div className="h-full w-52 bg-gray-50 border-r border-gray-200 overflow-hidden">
        <div className="flex flex-col h-full">
          {/* Logo */}
          {/* <div className="flex items-center h-16  px-6 bg-white shadow-sm">
            <span className="text-2xl font-bold text-indigo-600">
              ApplyGenius.ai
            </span>
          </div> */}
          {/* <div className="flex items-center h-16  px-6 bg-white shadow-sm">
            <Target className="h-8 w-8 text-primarybtn ml-2" /> ApplyGenius
            <span className="text-primarybtn">.ai</span>
          </div> */}
          <div className="flex items-center justify-center w-full mt-4">
            <a className="flex items-center" href="/">
              <svg
                className="h-8 w-8 sm:h-5 sm:w-5"
                viewBox="0 0 100 100"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#E442FC"
                  strokeWidth="5"
                ></circle>
                <circle
                  cx="50"
                  cy="50"
                  r="25"
                  fill="none"
                  stroke="#0C98EE"
                  strokeWidth="5"
                ></circle>
                <circle
                  cx="50"
                  cy="50"
                  r="12"
                  fill="none"
                  stroke="#19DA08"
                  strokeWidth="5"
                ></circle>
              </svg>
              <span className="ml-1 text-lg sm:text-md font-bold text-gray-900 text-center">
                ApplyGenius<span className="text-[#E543FC]">.ai</span>
              </span>
            </a>
          </div>

          {/* Navigation */}
          <div className="flex-1 flex flex-col pt-5 pb-4">
            <nav className="flex-1 px-3 space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      navigate(item.href);
                      setOpen(false);
                    }}
                    disabled={item.disabled}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                      isActive
                        ? "bg-white text-primarybtn shadow-sm"
                        : "text-gray-600 hover:bg-white hover:text-gray-900"
                    }`}
                  >
                    <Icon
                      className={`mr-3 flex-shrink-0 h-5 w-5 ${
                        isActive ? "text-primarybtn" : "text-gray-400"
                      }`}
                    />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* User section */}
          <div className="flex-shrink-0 bg-white border-t border-gray-200 p-2">
            <button
              onClick={() => {
                dispatch(logout());
                navigate("/");
              }}
              className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 hover:text-gray-900"
            >
              <ArrowLeftOnRectangleIcon className="h-5 w-5 mr-2 text-gray-400" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
