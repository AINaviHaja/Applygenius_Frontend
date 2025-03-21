import { Fragment, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { getAxios } from "../../api/axiosInstance";
import Cookies from "js-cookie";
import {
  setPaymentHistory,
  setShowPayment,
} from "../store/slices/subscriptionSlice";
import { useDispatch, useSelector } from "react-redux";

function PaymentHistory({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const { paymentHistory, showPayment } = useSelector(
    (state) => state.subscription
  );
  const userid = Cookies.get("userid");

  const handleClose = () => {
    dispatch(setShowPayment(false));
  };

  console.log(paymentHistory, "check payment history");
  return (
    <Transition.Root show={showPayment} as={Fragment}>
      <Dialog as="div" className="fixed inset-0 z-50" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-900 bg-opacity-75" />
        </Transition.Child>

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="relative bg-white rounded-xl shadow-2xl max-w-3xl w-full p-6 overflow-y-auto max-h-[90vh]">
            {/* Close Icon */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 transition"
              aria-label="Close"
            >
              {/* You can replace with <X size={20} /> if using lucide-react */}
              <span className="text-xl font-bold">×</span>
            </button>

            <Dialog.Title className="text-2xl font-semibold text-gray-800 mb-6 pr-10">
              Payment History
            </Dialog.Title>

            {paymentHistory?.length > 0 ? (
              <div className="space-y-4">
                {paymentHistory.map((item, index) => (
                  <div
                    key={index}
                    className="bg-gray-50 p-5 rounded-lg shadow-sm border"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                      <p className="text-sm text-gray-700">
                        <strong>Transaction Date:</strong>{" "}
                        {new Date(
                          item.payment_date || item.created_at
                        ).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gray-700">
                        <strong>Next Billing Date:</strong>{" "}
                        {new Date(item.next_billing_date).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gray-700">
                        <strong>Status:</strong>{" "}
                        <span
                          className={`font-semibold ${
                            item.status === "paid"
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {item.status}
                        </span>
                      </p>
                      <p className="text-sm text-gray-700">
                        <strong>Amount:</strong> ₹{item.amount}
                      </p>
                      <p className="text-sm text-gray-700">
                        <strong>Invoice ID:</strong> {item.invoiceId}
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <a
                        href={item.invoice_pdf}
                        download
                        className="text-white bg-primarybtn hover:bg-primarybtn/90 px-4 py-2 rounded-full text-sm"
                      >
                        Download Invoice
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No payment history found.</p>
            )}

            <div className="mt-6 flex justify-end">
              <button
                onClick={handleClose}
                className="px-5 py-2 bg-white border borderblack text-black rounded-full hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

export default PaymentHistory;
