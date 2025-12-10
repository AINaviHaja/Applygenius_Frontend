import { Quote } from "lucide-react";

const testimonialsData = [
  {
    quote:
      "I was getting auto-rejected on 100+ applications because I lacked the right terminology. AG analyzed my standard backend background and showed me exactly how to rephrase it for AI roles. This optimization helped me beat the ATS and secure a Series B AI startup interview.",
    name: "Alex Chen",
    role: "LLM Engineer",
    previousRole: "Previously: Backend Engineer, 5 YOE",
    image: "https://randomuser.me/api/portraits/men/32.jpg",
  },
  {
    quote:
      "The hardest part was quantifying technical impact. This tool forced me to dig up the metrics on my API latency work, which ended up being the main talking point in my interview for an MLOps role.",
    name: "Jordan Martinez",
    role: "AI Platform Engineer",
    previousRole: "Previously: Full-Stack Developer, 2 YOE",
    image: "https://randomuser.me/api/portraits/men/45.jpg",
  },
  {
    quote:
      "I used the LLM Engineer interview prep feature to practice explaining my architecture choices. It gave me the confidence to show how my Distributed Systems background is perfect for training large models.",
    name: "Sam Patel",
    role: "Senior AI Engineering Manager",
    previousRole: "Previously: Engineering Director, 12 YOE",
    image: "https://randomuser.me/api/portraits/men/86.jpg",
  },
  {
    quote:
      "The translation of my Java backend skills to AI infrastructure terms was flawless. Recruiters finally understood that scalable systems are scalable systems, regardless of the stack.",
    name: "Sarah Jenkins",
    role: "AI Infrastructure Engineer",
    previousRole: "Previously: Sr. Java Developer, 7 YOE",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
  },
  {
    quote:
      "I didn't realize my work on search algorithms was so relevant to RAG applications until ApplyGenius framed it that way. Now I work on Large Language Models daily.",
    name: "David Okonjo",
    role: "LLM Application Engineer",
    previousRole: "Previously: Search Engineer, 4 YOE",
    image: "https://randomuser.me/api/portraits/men/22.jpg",
  },
  {
    quote:
      "My biggest struggle was proving that my 8 years of Java experience mattered for AI roles. This tool completely reframed my past projects, highlighting the transferable data skills I didn't even know I had. It bridged the gap perfectly.",
    name: "Emily Zhang",
    role: "AI Research Engineer",
    previousRole: "Previously: Software Engineer, 3 YOE",
    image: "https://randomuser.me/api/portraits/women/65.jpg",
  },
];

const Testimonials = () => {
  return (
    <section className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-base text-blue-600 font-semibold tracking-wide uppercase mb-2">
            LANDING INTERVIEW ISN'T LUCK. IT'S A SYSTEM.
          </h2>
          <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Don't just take our word for it...
          </h3>
          <p className="text-lg text-slate-600">
            Read what our users are saying about ApplyGenius
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonialsData.map((t, i) => (
            <div
              key={i}
              className="bg-white p-8 rounded-xl shadow-lg border border-slate-100 flex flex-col"
            >
              <div className="flex items-center gap-4 mb-6">
                <img
                  src={t.image}
                  alt={t.name}
                  className="w-12 h-12 rounded-full object-cover border border-blue-100"
                />
                <div>
                  <h5 className="text-slate-900 font-bold leading-tight">
                    {t.name}
                  </h5>
                  <p className="text-blue-600 text-sm font-medium">{t.role}</p>
                </div>
              </div>
              <Quote className="w-8 h-8 text-blue-200 mb-4" />
              <p className="text-slate-700 italic mb-6 flex-grow text-sm md:text-base">
                "{t.quote}"
              </p>
              <div className="mt-auto border-t border-slate-100 pt-4">
                <p className="text-slate-400 text-xs font-medium">
                  {t.previousRole}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
