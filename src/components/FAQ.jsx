import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const faqData = [
  {
    question: "What happens after I cancel my subscription?",
    answer:
      "Cancellations will not trigger a refund for any subscription fees already paid. When you cancel, you retain access to your subscribed features until the end of your current billing cycle.",
  },
  {
    question: "Can I cancel my subscription at any time?",
    answer:
      "Yes, you can cancel your subscription at any time. Once you cancel, you will still have access to all of your existing job applications within ApplyGenius.",
  },
  {
    question: "Can I try ApplyGenius for free?",
    answer:
      "Yes! By default all users can optimize 3 CVs per month for free, with our most basic ATS optimization. Once you hit the monthly limit, you will have to upgrade your plan to continue using ApplyGenius.",
  },
  {
    question: "What payment methods are available?",
    answer:
      "We currently accept all major credit card brands through our secure Stripe checkout.",
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section className="py-20 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-base text-blue-600 font-semibold tracking-wide uppercase mb-2">
            FAQ
          </h2>
          <h3 className="text-3xl md:text-4xl font-bold text-slate-900">
            Pricing FAQs
          </h3>
        </div>

        <div className="space-y-4">
          {faqData.map((item, index) => (
            <div
              key={index}
              className="border border-slate-200 rounded-lg overflow-hidden"
            >
              <button
                className="w-full px-6 py-4 text-left flex justify-between items-center bg-white hover:bg-slate-50 transition-colors focus:outline-none"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <span className="font-semibold text-slate-900 pr-8">
                  {item.question}
                </span>
                {openIndex === index ? (
                  <ChevronUp className="w-5 h-5 text-blue-600 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
                )}
              </button>

              {openIndex === index && (
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-200">
                  <p className="text-slate-600">{item.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
