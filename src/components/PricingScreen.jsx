import { Fragment, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon, CheckIcon } from "@heroicons/react/24/outline";
import { Star } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  setShowPricing,
  setRenewalMode,
} from "../store/slices/subscriptionSlice";
import { getAxios } from "../../api/axiosInstance";
import { setPlanDetails } from "../store/slices/landingSlice";
import Cookies from "js-cookie";
import SuccessStories from "./landingpage/SuccessStories";
import SubscriptionPlan from "./landingpage/SubscriptionPlan";
import { Modal } from "antd";
import { useNavigate } from "react-router-dom";

function PricingScreen() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showPricing, subscriptionDetails } = useSelector(
    (state) => state.subscription
  );

  const onClose = () => {
    navigate(-1);
    dispatch(setRenewalMode(false));
  };

  const isVisible = { testimonials: true, pricing: true };

  useEffect(() => {
    getAxios("getsubscription-v2", "get", false)
      .then((res) => {
        dispatch(setPlanDetails(res));
      })
      .catch(console.log);
  }, []);

  return (
    // <Transition.Root show={showPricing} as={Fragment}>
    //   <Dialog
    //     as="div"
    //     className="fixed inset-0 z-50 overflow-hidden"
    //     onClose={onClose}
    //   >
    //     <div className="modal-box  bg-base-100 absolute inset-0">
    //       {/* <div className=" modal-box bg-base-100 h-screen max-h-full w-full max-w-full"> */}
    //       <Transition.Child
    //         as={Fragment}
    //         enter="ease-out duration-300"
    //         enterFrom="opacity-0"
    //         enterTo="opacity-100"
    //         leave="ease-in duration-200"
    //         leaveFrom="opacity-100"
    //         leaveTo="opacity-0"
    //       >
    //         <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
    //       </Transition.Child>

    //       <div className="fixed inset-0 overflow-y-auto scrollbar-hide">
    //         <div className="flex min-h-full items-center justify-center p-4">
    //           <Transition.Child
    //             as={Fragment}
    //             enter="ease-out duration-300"
    //             enterFrom="opacity-0 scale-95"
    //             enterTo="opacity-100 scale-100"
    //             leave="ease-in duration-200"
    //             leaveFrom="opacity-100 scale-100"
    //             leaveTo="opacity-0 scale-95"
    //           >
    //             <Dialog.Panel className="fixed inset-0 w-full min-h-screen flex flex-col bg-gray-100 overflow-y-auto">
    //               {/* Close Button with Rotation Animation */}
    //               <div className="absolute right-0 top-0 pr-4 pt-4">
    //                 <button
    //                   type="button"
    //                   className="rounded-full p-2 text-gray-400 hover:text-gray-500 focus:outline-none transition-transform duration-300 hover:rotate-180"
    //                   onClick={onClose}
    //                 >
    //                   <span className="sr-only">Close</span>
    //                   <XMarkIcon className="h-6 w-6" aria-hidden="true" />
    //                 </button>
    //               </div>

    //               <div className="bg-white px-4 pt-5 sm:p-6 w-full">
    //                 <div className="text-center">
    //                   <h2 className="text-3xl font-bold text-gray-900">
    //                     Simple, Transparent Pricing
    //                   </h2>
    //                   <p className="mt-4 text-xl text-gray-600">
    //                     Choose the plan that best fits your needs
    //                   </p>
    //                 </div>

    //                 {/* Pricing Section */}
    //                 <SubscriptionPlan
    //                   isVisible={isVisible}
    //                   showCloseButton={true}
    //                   onClose={onClose}
    //                   landingPage={false}
    //                 />

    //                 {/* Testimonials Section */}
    //                 <SuccessStories isVisible={isVisible} landingPage={false} />
    //               </div>
    //             </Dialog.Panel>
    //           </Transition.Child>
    //         </div>
    //       </div>
    //     </div>
    //   </Dialog>
    // </Transition.Root>
    <Modal
      open={showPricing}
      onCancel={onClose}
      footer={null}
      closable={false}
      width="100%"
      style={{
        top: 0,
        height: "100vh",
        padding: 0,
        maxWidth: "100%",
        margin: 0,
      }}
      bodyStyle={{
        height: "100%",
        padding: 0,
        overflowY: "auto",
        overflowX: "hidden",
      }}
      maskStyle={{
        backgroundColor: "rgba(107, 114, 128, 0.75)",
        transition: "opacity 0.3s ease-in-out",
      }}
      className="transition-all duration-300 ease-in-out"
      zIndex={2050}
    >
      {/* Close Button (top right) */}
      <div className="absolute right-4 top-4 z-10">
        <button
          type="button"
          className="rounded-full p-2 text-gray-400 hover:text-gray-500 focus:outline-none transition-transform duration-300 hover:rotate-180 bg-white shadow-md"
          onClick={onClose}
        >
          <span className="sr-only">Close</span>
          <XMarkIcon className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>

      {/* Main Content */}
      <div className="w-full overflow-x-hidden">
        {/* <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            Pick a Plan,
            <br />
            Start for free.
          </h2>
          <p className="mt-4 text-xl text-gray-600">
            Choose your ideal plan. No obligation, cancel anytime.
          </p>
        </div> */}

        <SubscriptionPlan
          isVisible={isVisible}
          showCloseButton={true}
          onClose={onClose}
          landingPage={false}
        />

        {/* <SuccessStories isVisible={isVisible} landingPage={false} /> */}
      </div>
    </Modal>
  );
}

export default PricingScreen;
