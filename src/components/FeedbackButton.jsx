import { Fragment, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon, ChatBubbleLeftIcon } from "@heroicons/react/24/outline";
import { ThumbsUp, AlertTriangle, Lightbulb, Send } from "lucide-react";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { getAxios } from "../../api/axiosInstance";
import { message } from "antd";

const FeedbackButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    whatYouLike: "",
    whatNeedsImproving: "",
    newFeaturesNeeded: "",
  });

  const { userProfileInfo } = useSelector((state) => state.auth);
  const location = useLocation();

  // Pages where feedback button should not be shown
  const excludedPaths = [
    "/signin",
    "/login",
    "/verify-code",
    "/signup",
    "/forgot-password",
    "/reset-password",
  ];

  // Don't render if user is not logged in or on excluded pages
  if (!userProfileInfo?._id || excludedPaths.includes(location.pathname)) {
    return null;
  }

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const getBrowserInfo = (userAgent) => {
    if (userAgent.includes("Chrome") && !userAgent.includes("Edg"))
      return "Chrome";
    if (userAgent.includes("Firefox")) return "Firefox";
    if (userAgent.includes("Safari") && !userAgent.includes("Chrome"))
      return "Safari";
    if (userAgent.includes("Edg")) return "Edge";
    if (userAgent.includes("Opera")) return "Opera";
    return "Unknown";
  };

  const getPageName = () => {
    const pathName = location.pathname;
    const segments = pathName.split("/").filter(Boolean);
    return segments.length > 0 ? segments[segments.length - 1] : "home";
  };

  const generateSessionId = () => {
    const userId = userProfileInfo?._id || "anonymous";
    const timestamp = Date.now();
    return `${userId}_${timestamp}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate at least one field is filled
    if (
      !formData.whatYouLike.trim() &&
      !formData.whatNeedsImproving.trim() &&
      !formData.newFeaturesNeeded.trim()
    ) {
      message.warning("Please provide feedback in at least one field");
      return;
    }

    setIsSubmitting(true);

    try {
      const sessionId = generateSessionId();
      const browserInfo = getBrowserInfo(navigator.userAgent);
      const pageName = getPageName();

      // Format timestamp for Slack
      const formattedTime = new Date().toLocaleString("en-GB", {
        day: "numeric",
        month: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });

      // Prepare Slack payload
      const slackPayload = {
        input: {
          text: `📝 User Feedback on ${formattedTime} from ${
            userProfileInfo?.name || "Unknown User"
          }`,
          blocks: [
            {
              type: "header",
              text: {
                type: "plain_text",
                text: `📝 User Feedback - ${formattedTime}`,
                emoji: true,
              },
            },
            {
              type: "section",
              text: {
                type: "mrkdwn",
                text: `*From:* ${
                  userProfileInfo?.email || "Unknown Email"
                }\n*Page:* ${pageName} • *Browser:* ${browserInfo}`,
              },
            },
            {
              type: "divider",
            },
          ],
        },
      };

      // Add feedback sections
      if (formData.whatYouLike.trim()) {
        slackPayload.input.blocks.push({
          type: "section",
          text: {
            type: "mrkdwn",
            text: `*👍 What they like*\n${formData.whatYouLike.trim()}`,
          },
        });
      }

      if (formData.whatNeedsImproving.trim()) {
        slackPayload.input.blocks.push({
          type: "section",
          text: {
            type: "mrkdwn",
            text: `*⚠️ What needs improving*\n${formData.whatNeedsImproving.trim()}`,
          },
        });
      }

      if (formData.newFeaturesNeeded.trim()) {
        slackPayload.input.blocks.push({
          type: "section",
          text: {
            type: "mrkdwn",
            text: `*💡 New features needed*\n${formData.newFeaturesNeeded.trim()}`,
          },
        });
      }

      // Add footer
      slackPayload.input.blocks.push(
        {
          type: "divider",
        },
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: `🔗 *Full URL:* <${window.location.href}|View Page>`,
          },
        }
      );
      // Prepare payload for user_feedback API
      const feedbackPayload = {
        user_id: userProfileInfo?._id || null,
        page_url: window.location.href,
        page_route: pageName,
        what_you_like: formData.whatYouLike.trim(),
        what_needs_improving: formData.whatNeedsImproving.trim(),
        new_features_needed: formData.newFeaturesNeeded.trim(),
        session_id: sessionId,
        user_agent: navigator.userAgent,
        is_active: true,
        slackPayload,
      };

      // Send to user_feedback API
      await getAxios("feedback-n8n-dev", "post", feedbackPayload, false);

      message.success("Thank you for your feedback!");

      // Reset form and close modal
      setFormData({
        whatYouLike: "",
        whatNeedsImproving: "",
        newFeaturesNeeded: "",
      });
      setIsOpen(false);
    } catch (error) {
      console.error("Error submitting feedback:", error);
      message.error("Failed to submit feedback. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Floating Feedback Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all duration-200 z-50 group"
        aria-label="Share Feedback"
      >
        <ChatBubbleLeftIcon className="h-6 w-6" />
        <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white text-sm px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          Share Feedback
        </span>
      </button>

      {/* Feedback Modal */}
      <Transition.Root show={isOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-[9999]"
          onClose={() => setIsOpen(false)}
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
            <div className="fixed inset-0 bg-gray-900 bg-opacity-50 transition-opacity" />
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
                <Dialog.Panel className="relative transform overflow-hidden rounded-2xl bg-white px-6 pb-6 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-2xl">
                  {/* Close Button */}
                  <button
                    onClick={() => setIsOpen(false)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>

                  {/* Header */}
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <ChatBubbleLeftIcon className="h-6 w-6 text-gray-700" />
                      <Dialog.Title className="text-2xl font-bold text-gray-900">
                        Share Your Feedback
                      </Dialog.Title>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Help us improve ApplyGenius AI by sharing your thoughts
                      and suggestions. Your feedback is valuable to us!
                    </p>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* What do you like */}
                    <div>
                      <label className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-2">
                        <ThumbsUp className="h-5 w-5 text-green-600" />
                        What do you like about ApplyGenius AI?
                      </label>
                      <textarea
                        value={formData.whatYouLike}
                        onChange={(e) =>
                          handleInputChange("whatYouLike", e.target.value)
                        }
                        placeholder="Tell us what's working well for you..."
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                      />
                    </div>

                    {/* What needs improving */}
                    <div>
                      <label className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-2">
                        <AlertTriangle className="h-5 w-5 text-orange-600" />
                        What needs improving?
                      </label>
                      <textarea
                        value={formData.whatNeedsImproving}
                        onChange={(e) =>
                          handleInputChange(
                            "whatNeedsImproving",
                            e.target.value
                          )
                        }
                        placeholder="Share what could be better or any issues you've encountered..."
                        rows={3}
                        className="w-full px-4 py-3 border-2 border-gray-900 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                      />
                    </div>

                    {/* What new features */}
                    <div>
                      <label className="flex items-center gap-2 text-base font-semibold text-gray-900 mb-2">
                        <Lightbulb className="h-5 w-5 text-yellow-600" />
                        What new features would benefit you?
                      </label>
                      <textarea
                        value={formData.newFeaturesNeeded}
                        onChange={(e) =>
                          handleInputChange("newFeaturesNeeded", e.target.value)
                        }
                        placeholder="Suggest new features or capabilities you'd like to see..."
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 mt-6">
                      <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`px-6 py-2.5 text-sm font-semibold text-white rounded-lg flex items-center gap-2 transition-all ${
                          isSubmitting
                            ? "bg-blue-400 cursor-not-allowed"
                            : "bg-blue-600 hover:bg-blue-700"
                        }`}
                      >
                        {isSubmitting ? (
                          <>
                            <svg
                              className="animate-spin h-4 w-4"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              />
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              />
                            </svg>
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            Send Feedback
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
    </>
  );
};

export default FeedbackButton;
