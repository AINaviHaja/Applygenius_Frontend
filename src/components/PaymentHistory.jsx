import { Fragment, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { getAxios } from "../../api/axiosInstance";
import Cookies from "js-cookie";
import {
  setPaymentHistory,
  setShowPayment,
} from "../store/slices/subscriptionSlice";
import { useDispatch, useSelector } from "react-redux";
import { Download } from "lucide-react";
import { XMarkIcon } from "@heroicons/react/24/solid";

function PaymentHistory({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const { paymentHistory, showPayment } = useSelector(
    (state) => state.subscription
  );
  const userid = Cookies.get("userid");

  const handleClose = () => {
    dispatch(setShowPayment(false));
  };

  // useEffect(() => {
  //   if (userid != undefined) {
  //     getAxios("Gethistory", "post", { userId: userid }, false)
  //       .then((res) => {
  //         dispatch(setPaymentHistory(res));
  //       })
  //       .catch((e) => {
  //         console.log(e);
  //       });
  //   }
  // }, []);
  console.log(paymentHistory, "payment history");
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
          <Dialog.Panel className="relative bg-white rounded-xl shadow-2xl max-w-4xl w-full p-6 overflow-y-auto max-h-[90vh]">
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 transition"
              aria-label="Close"
            >
              <XMarkIcon className="h-6 w-6" aria-hidden="true" />
            </button>

            <Dialog.Title className="text-2xl font-semibold text-gray-800 mb-6 pr-10">
              Billing & Payment History
            </Dialog.Title>

            {/* {paymentHistory?.length > 0 ? (
              <div className="space-y-4">
                {paymentHistory.map((item, index) => {
                  const transactionDate = item.payment_date || item.created_at;
                  const billingDate = item.next_billing_date;
                  console.log(item, "check item");
                  const statusColor =
                    item.status === "paid" ? "text-green-600" : "text-red-600";

                  return (
                    <div
                      key={index}
                      className="bg-gray-50 p-5 rounded-lg shadow-sm border"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-4 mb-4">
                        <p className="text-sm text-gray-700">
                          <strong>Payment Date:</strong>{" "}
                          {transactionDate
                            ? new Date(transactionDate).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                }
                              )
                            : "-"}
                        </p>
                        <p className="text-sm text-gray-700">
                          <strong>Next Billing:</strong>{" "}
                          {billingDate
                            ? new Date(billingDate).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                }
                              )
                            : "-"}
                        </p>
                        <p className="text-sm text-gray-700">
                          <strong>Status:</strong>{" "}
                          <span className={`font-semibold ${statusColor}`}>
                            {item.status}
                          </span>
                        </p>
                        <p className="text-sm text-gray-700">
                          <strong>Amount Paid:</strong> ${item.amount}
                        </p>
                        <p className="text-sm text-gray-700 md:col-span-2">
                          <strong>Invoice ID:</strong> {item.invoiceId}
                        </p>
                      </div>

                      <div className="flex justify-end">
                        <a
                          href={item.invoice_pdf}
                          download
                          className="flex items-center gap-2 text-white bg-primarybtn hover:bg-primarybtn/90 px-4 py-2 rounded-full text-sm transition"
                          title="Download PDF Invoice"
                        >
                          <Download className="w-4 h-4" />
                          Download Invoice
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500">No payment history found.</p>
            )} */}
            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                <thead className="bg-gray-100 text-sm text-gray-600 text-left">
                  <tr>
                    <th className="px-4 py-3">Invoice Number</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>

                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="text-sm text-gray-800">
                  {paymentHistory.map((item, index) => {
                    console.log(item, "check item");

                    const transactionDate =
                      item.payment_date || item.created_at;
                    const formattedDate = transactionDate
                      ? new Date(transactionDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "-";
                    // const [day, month] = formattedDate?.split(" ");
                    const invoice_id =
                      // formattedDate
                      //   ? day + " " + month + "/" + (item?.invoice_number || "")
                      //   :
                      item?.invoice_number || "";
                    const statusClass =
                      item.status === "paid"
                        ? "text-green-600 bg-green-50"
                        : "text-red-600 bg-red-50";

                    return (
                      <tr
                        key={index}
                        className="border-t border-gray-200 hover:bg-gray-50 transition"
                      >
                        <td className="px-4 py-3">{invoice_id}</td>
                        <td className="px-4 py-3">{formattedDate}</td>
                        <td className="px-4 py-3 font-semibold text-gray-900">
                          ${item.amount}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${statusClass}`}
                          >
                            {item.status?.charAt(0).toUpperCase() +
                              item.status.slice(1)}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <button className="border border-primarybtn rounded-lg py-1 px-2">
                            <a
                              href={item.Receipt_url}
                              download
                              title="Download PDF Invoice"
                              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-normal"
                            >
                              <Download className="w-4 h-3" />
                              Payment Receipt
                            </a>
                          </button>
                          {/* <button className="border border-primarybtn rounded-lg py-1 px-2 ml-3">
                            <a
                              href={item.invoice_pdf}
                              download
                              title="Download PDF Invoice"
                              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-normal"
                            >
                              <Download className="w-4 h-3" />
                              Invoice
                            </a>
                          </button> */}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={handleClose}
                className="px-5 py-2 bg-white border border-gray-300 text-black rounded-full hover:bg-gray-100"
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
