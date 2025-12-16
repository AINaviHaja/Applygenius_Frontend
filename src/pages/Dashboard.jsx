import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ChartBarIcon,
  DocumentIcon,
  BriefcaseIcon,
  ClockIcon,
  ArrowTrendingUpIcon,
  EllipsisHorizontalIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import CVGrid from "../components/CVGrid";
import JobsList from "../components/JobsList";
import { trackDashboardUsed } from "../utils/eventTracking";
import Cookies from "js-cookie";

function Dashboard() {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState("week");
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    const userId = Cookies.get("userid");
    const email = user?.email;

    if (userId || email) {
      trackDashboardUsed({
        userId: userId,
        email: email,
      });
    }
  }, [user]);

  const stats = [
    {
      name: "Total CVs",
      value: "12",
      icon: DocumentIcon,
      trend: "+2 this week",
    },
    {
      name: "Applications",
      value: "48",
      icon: BriefcaseIcon,
      trend: "+5 this week",
    },
    { name: "Interviews", value: "6", icon: ClockIcon, trend: "+1 this week" },
    {
      name: "Response Rate",
      value: "68%",
      icon: ArrowTrendingUpIcon,
      trend: "+4% this week",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here's what's happening with your job search.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/resume/add")}
            className="inline-flex items-center justify-center rounded-lg border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <PlusIcon className="h-5 w-5 mr-1.5" />
            Add New CV
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.name}
              className="relative overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:px-6"
            >
              <dt>
                <div className="absolute rounded-md bg-indigo-50 p-3">
                  <Icon
                    className="h-6 w-6 text-indigo-600"
                    aria-hidden="true"
                  />
                </div>
                <p className="ml-16 truncate text-sm font-medium text-gray-500">
                  {stat.name}
                </p>
              </dt>
              <dd className="ml-16 flex items-baseline">
                <p className="text-2xl font-semibold text-gray-900">
                  {stat.value}
                </p>
                <p className="ml-2 flex items-baseline text-sm text-gray-500">
                  <span className="text-green-600 whitespace-pre">
                    {stat.trend}
                  </span>
                </p>
              </dd>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* CVs Section */}
        <div className="rounded-lg bg-white shadow">
          <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold leading-6 text-gray-900">
                Recent CVs
              </h2>
              <button className="text-sm text-gray-400 hover:text-gray-500">
                <EllipsisHorizontalIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <CVGrid />
          </div>
        </div>

        {/* Jobs Section */}
        <div className="rounded-lg bg-white shadow">
          <div className="border-b border-gray-200 px-4 py-5 sm:px-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold leading-6 text-gray-900">
                Recent Applications
              </h2>
              <button className="text-sm text-gray-400 hover:text-gray-500">
                <EllipsisHorizontalIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <JobsList />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
