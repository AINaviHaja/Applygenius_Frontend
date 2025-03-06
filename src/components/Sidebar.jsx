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
          <div className="flex items-center h-16  px-6 bg-white shadow-sm">
            <Target className="h-8 w-8 text-blue-600 ml-2" /> ApplyGenius
            <span className="text-blue-600">.ai</span>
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
                        ? "bg-white text-indigo-600 shadow-sm"
                        : "text-gray-600 hover:bg-white hover:text-gray-900"
                    }`}
                  >
                    <Icon
                      className={`mr-3 flex-shrink-0 h-5 w-5 ${
                        isActive ? "text-indigo-500" : "text-gray-400"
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
