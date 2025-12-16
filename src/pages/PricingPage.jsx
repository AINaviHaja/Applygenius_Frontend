import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { getAxios } from "../../api/axiosInstance";
import { setPlanDetails } from "../store/slices/landingSlice";
import SubscriptionPlan from "../components/landingpage/SubscriptionPlan";
import { setRenewalMode } from "../store/slices/subscriptionSlice";
import Testimonials from "../components/Testimonials";
import FAQ from "../components/FAQ";
import { trackPricingViewed } from "../utils/eventTracking";
import Cookies from "js-cookie";

function PricingPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { subscriptionDetails } = useSelector((state) => state.subscription);

  const isVisible = { testimonials: true, pricing: true };

  useEffect(() => {
    const userid = Cookies.get("userid");

    // Track pricing page viewed
    trackPricingViewed({
      userId: userid,
      plansShown: ["Pro", "Plus", "Career+"],
    });

    getAxios("getsubscription-v2", "get", false)
      .then((res) => {
        dispatch(setPlanDetails(res));
      })
      .catch(console.log);
  }, []);

  const handleGoBack = () => {
    dispatch(setRenewalMode(false));
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Close button */}
      <button
        onClick={handleGoBack}
        className="fixed top-6 right-6 z-50 p-2 rounded-full bg-white hover:bg-gray-100 shadow-lg transition-all duration-200 group"
        aria-label="Close"
      >
        <X className="w-6 h-6 text-gray-600 group-hover:text-gray-900" />
      </button>

      {/* Main Content */}
      <div className="w-full overflow-x-hidden">
        <SubscriptionPlan
          isVisible={isVisible}
          showCloseButton={false}
          onClose={null}
          landingPage={false}
        />
        <Testimonials />
        <FAQ />
      </div>
    </div>
  );
}

export default PricingPage;
