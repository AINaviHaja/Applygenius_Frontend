import {
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  BriefcaseIcon,
  MapPinIcon,
  AcademicCapIcon,
  WrenchScrewdriverIcon,
  DocumentTextIcon,
  TrophyIcon,
  LinkIcon,
  CalendarIcon,
  BuildingOfficeIcon,
  CheckBadgeIcon,
} from "@heroicons/react/24/outline";
import { motion } from "framer-motion";
// utils/highlightDiff.js
import { diff_match_patch, DIFF_INSERT, DIFF_EQUAL } from "diff-match-patch";
import moment from "moment";

const ResumeDisplay = ({ resumeData, previewApplication, istailored }) => {
  console.log(resumeData, "resume data in resume display");
  console.log(previewApplication, "preview application data");
  function highlightTextDiff(originalText = "", tailoredText = "") {
    const dmp = new diff_match_patch();
    console.log(originalText, "original text");
    console.log(tailoredText, "tailored text");
    const diffs = dmp.diff_main(originalText, tailoredText);
    dmp.diff_cleanupSemantic(diffs);

    return diffs
      .map(([op, text]) => {
        if (op === DIFF_INSERT) {
          return `<span style="background-color: yellow;">${text}</span>`;
        } else if (op === DIFF_EQUAL) {
          return text;
        }
        return "";
      })
      .join("");
  }
  if (!resumeData) return null;

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 },
    },
  };
  const educationdata = istailored
    ? previewApplication?.alldata?.Teducation
    : resumeData?.education;
  const experiencedata = istailored
    ? previewApplication?.alldata?.Texperience?.map((x) => ({
        companyName: x.companyName,
        from: x.from,
        position: x.position,
        responsibilities: x.keyAchievements || x.responsibilities,
      }))
    : resumeData?.experience;
  const skillsdata = istailored
    ? previewApplication?.alldata?.Tskills
    : resumeData?.skills;

  const customSectionsData = istailored
    ? previewApplication?.alldata?.TcustomSections
    : resumeData?.customSections;
  console.log(customSectionsData, "custom sections data");
  const formatDateExp = (dateString, todateString, type, index) => {
    console.log(dateString, "date string");
    console.log(todateString, "to date string");

    if (!dateString || typeof dateString !== "string") return "";

    const lower = dateString.toLowerCase().trim();

    // Handle special cases like "present"
    if (["present", "till date"].includes(lower)) {
      return "Present";
    }

    const formats = [
      "MMM YYYY", // e.g., "Sep 2024"
      "MMMM YYYY", // e.g., "September 2024"
      "MM-YYYY", // e.g., "09-2024"
      "YYYY-MM", // e.g., "2024-09"
      "MM/YYYY", // e.g., "09/2024"
      "YYYY/MM", // e.g., "2024/09"
      "YYYY", // e.g., "2024"
    ];

    const parsed = moment(dateString, formats, true); // strict parsing
    console.log(todateString, "to date string");
    return parsed.isValid()
      ? ((["present", "till date"].includes(
          todateString?.toLowerCase()?.trim()
        ) ||
          todateString == "" ||
          todateString == null) &&
          todateString != undefined) ||
        type == "education"
        ? parsed.format("MMM YYYY")
        : parsed.format("YYYY")
      : "";
  };
  const name = "";
  const phoneNumber = "";
  const email = "";
  const appliedJobTitle = "";
  const location = "";
  const linkedinProfile = "";

  return (
    <motion.div
      className="bg-white p-6 rounded-xl shadow-md space-y-6 text-gray-800 max-w-4xl mx-auto"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Header with Name and Job Title */}
      <motion.div
        className="bg-gray-50 border border-gray-200 p-6 rounded-xl"
        variants={itemVariants}
      >
        <h2 className="text-2xl font-bold text-gray-800">
          {resumeData?.firstName} {resumeData?.lastName}
        </h2>
        {resumeData?.appliedJobTitle && (
          <div className="mt-2 flex items-center text-gray-700">
            <BriefcaseIcon className="w-5 h-5 mr-2 text-gray-500" />
            <span className="text-lg font-medium">
              {resumeData.appliedJobTitle}
            </span>
          </div>
        )}
      </motion.div>

      {/* Contact Information */}
      <motion.section
        className="bg-white rounded-xl p-5 border border-gray-200"
        variants={itemVariants}
      >
        <div className="flex flex-wrap gap-4 justify-between">
          {resumeData?.email && (
            <div className="flex items-center bg-gray-50 px-4 py-3 rounded-lg border border-gray-200">
              <EnvelopeIcon className="w-5 h-5 text-gray-600 mr-3" />
              <div>
                <div className="text-xs text-gray-500 font-medium">Email</div>
                <div className="text-sm text-gray-700">{resumeData.email}</div>
              </div>
            </div>
          )}

          {resumeData?.phoneNumber && (
            <div className="flex items-center bg-gray-50 px-4 py-3 rounded-lg border border-gray-200">
              <PhoneIcon className="w-5 h-5 text-gray-600 mr-3" />
              <div>
                <div className="text-xs text-gray-500 font-medium">Phone</div>
                <div className="text-sm text-gray-700">
                  {resumeData.phoneNumber}
                </div>
              </div>
            </div>
          )}

          {resumeData?.location && (
            <div className="flex items-center bg-gray-50 px-4 py-3 rounded-lg border border-gray-200">
              <MapPinIcon className="w-5 h-5 text-gray-600 mr-3" />
              <div>
                <div className="text-xs text-gray-500 font-medium">
                  Location
                </div>
                <div className="text-sm text-gray-700">
                  {resumeData?.location?.city &&
                    `${resumeData.location.city}, `}
                  {resumeData?.location?.country}
                </div>
              </div>
            </div>
          )}

          {resumeData?.linkedinProfile && (
            <div className="flex items-center bg-gray-50 px-4 py-3 rounded-lg border border-gray-200">
              <LinkIcon className="w-5 h-5 text-gray-600 mr-3" />
              <div>
                <div className="text-xs text-gray-500 font-medium">
                  LinkedIn
                </div>
                <a
                  href={resumeData.linkedinProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  Profile
                </a>
              </div>
            </div>
          )}
        </div>
      </motion.section>

      {console.log(resumeData, "previewed data")}
      {console.log(previewApplication?.alldata, "preview application data")}
      {/* Summary */}
      {resumeData?.summary && (
        <motion.section
          className="bg-white rounded-xl p-5 border border-gray-200"
          variants={itemVariants}
        >
          <h2 className="text-lg font-bold mb-3 text-gray-800 flex items-center">
            <div className="bg-gray-100 p-2 rounded-lg mr-3">
              <DocumentTextIcon className="w-5 h-5 text-gray-700" />
            </div>
            Professional Summary
          </h2>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div
              dangerouslySetInnerHTML={{
                __html: istailored
                  ? highlightTextDiff(
                      resumeData.summary,
                      previewApplication?.alldata?.Tsummary || ""
                    )
                  : resumeData.summary,
              }}
            />
          </div>
        </motion.section>
      )}
      {console.log(educationdata, "check experiece data")}
      {/* Experience */}
      {experiencedata?.length > 0 && (
        <motion.section
          className="bg-white rounded-xl p-5 border border-gray-200"
          variants={itemVariants}
        >
          <h2 className="text-lg font-bold mb-4 text-gray-800 flex items-center">
            <div className="bg-gray-100 p-2 rounded-lg mr-3">
              <BriefcaseIcon className="w-5 h-5 text-gray-700" />
            </div>
            Work Experience
          </h2>

          <div className="space-y-5">
            {experiencedata?.map((exp, i) => {
              const originalExp = resumeData?.experience?.[i] || {};

              const positionHTML = istailored
                ? highlightTextDiff(
                    originalExp?.position || "",
                    exp.position || ""
                  )
                : exp.position;

              const companyHTML = istailored
                ? highlightTextDiff(
                    originalExp?.companyName || "",
                    exp.companyName || ""
                  )
                : exp.companyName;

              return (
                <div
                  key={i}
                  className="relative pl-8 pb-5 border-l-2 border-gray-200 last:border-0 last:pb-0"
                >
                  <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-gray-500 border-2 border-white shadow-sm"></div>

                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="flex flex-wrap justify-between items-start gap-2">
                      <h3
                        className="font-bold text-gray-800 text-base"
                        dangerouslySetInnerHTML={{ __html: positionHTML }}
                      />
                      {(exp.from || exp.to) && (
                        <div className="flex items-center text-xs font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                          <CalendarIcon className="w-3 h-3 mr-1" />
                          {exp.from} {exp.from && exp.to && "-"}{" "}
                          {exp.to || "Present"}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center mt-2 text-sm text-gray-700">
                      <BuildingOfficeIcon className="w-4 h-4 mr-1.5 text-gray-600" />
                      <span
                        className="font-medium"
                        dangerouslySetInnerHTML={{ __html: companyHTML }}
                      />
                    </div>

                    {exp.responsibilities &&
                      exp.responsibilities?.length > 0 && (
                        <div className="mt-3 space-y-2">
                          <h4 className="text-sm font-semibold text-gray-700">
                            Key Achievements:
                          </h4>
                          <ul className="space-y-2">
                            {(Array.isArray(exp.responsibilities)
                              ? exp.responsibilities
                              : exp.responsibilities
                                  ?.split(/\. (?=[A-Z])/)
                                  ?.map((s) => s.trim())
                                  .filter(Boolean)
                            ).map((ach, idx) => {
                              const originalAch = Array.isArray(
                                resumeData?.experience?.[i]?.responsibilities
                              )
                                ? resumeData?.experience?.[i]
                                    ?.responsibilities?.[idx] || ""
                                : resumeData?.experience?.[i]
                                    ?.responsibilities || "";

                              const achHTML = istailored
                                ? highlightTextDiff(originalAch, ach)
                                : ach;

                              return (
                                <li
                                  key={idx}
                                  className="flex items-start text-sm"
                                >
                                  <CheckBadgeIcon className="w-5 h-5 text-gray-600 mr-2 flex-shrink-0 mt-0.5" />
                                  <span
                                    className="text-gray-700"
                                    dangerouslySetInnerHTML={{
                                      __html: achHTML,
                                    }}
                                  />
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* Education */}
      {educationdata?.length > 0 && (
        <motion.section
          className="bg-white rounded-xl p-5 border border-gray-200"
          variants={itemVariants}
        >
          <h2 className="text-lg font-bold mb-4 text-gray-800 flex items-center">
            <div className="bg-gray-100 p-2 rounded-lg mr-3">
              <AcademicCapIcon className="w-5 h-5 text-gray-700" />
            </div>
            Education
          </h2>

          <div className="space-y-4">
            {educationdata.map((edu, i) => {
              const originalEdu = resumeData?.education?.[i] || {};

              const degreeHTML = istailored
                ? highlightTextDiff(originalEdu?.degree || "", edu.degree || "")
                : edu.degree;

              const institutionHTML = istailored
                ? highlightTextDiff(
                    originalEdu?.institution || "",
                    edu.institution || ""
                  )
                : edu.institution;

              const descriptionHTML = istailored
                ? highlightTextDiff(
                    originalEdu?.description || "",
                    edu.description || ""
                  )
                : edu.description;

              return (
                <div
                  key={i}
                  className="bg-gray-50 p-4 rounded-lg border border-gray-200"
                >
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <h3
                      className="font-bold text-gray-800"
                      dangerouslySetInnerHTML={{ __html: degreeHTML }}
                    />
                    {(edu.from || edu.to) && (
                      <div className="flex items-center text-xs font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                        <CalendarIcon className="w-3 h-3 mr-1" />
                        {formatDateExp(edu.from, "", "education") || ""}{" "}
                        {edu.to && edu.from && "-"}{" "}
                        {formatDateExp(edu.to, "", "education") || ""}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center mt-2 text-sm text-gray-700">
                    <BuildingOfficeIcon className="w-4 h-4 mr-1.5 text-gray-600" />
                    <span
                      className="font-medium"
                      dangerouslySetInnerHTML={{ __html: institutionHTML }}
                    />
                  </div>

                  {edu.description && (
                    <p
                      className="text-gray-600 mt-2 text-sm"
                      dangerouslySetInnerHTML={{ __html: descriptionHTML }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* Skills */}
      {skillsdata?.length > 0 && (
        <motion.section
          className="bg-white rounded-xl p-5 border border-gray-200"
          variants={itemVariants}
        >
          <h2 className="text-lg font-bold mb-4 text-gray-800 flex items-center">
            <div className="bg-gray-100 p-2 rounded-lg mr-3">
              <WrenchScrewdriverIcon className="w-5 h-5 text-gray-700" />
            </div>
            Skills
          </h2>

          <div className="flex flex-wrap gap-2">
            {skillsdata.map((skill, i) => {
              const tailoredSkill =
                typeof skill === "string"
                  ? skill
                  : skill?.name || skill?.skill || JSON.stringify(skill);

              const originalSkill =
                typeof resumeData.skills?.[i] === "string"
                  ? resumeData.skills[i]
                  : resumeData.skills?.[i]?.name ||
                    resumeData.skills?.[i]?.skill ||
                    "";

              const skillContent = istailored
                ? highlightTextDiff(originalSkill, tailoredSkill)
                : tailoredSkill;

              return (
                <span
                  key={i}
                  className="inline-block text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 px-4 py-2 rounded-full hover:bg-gray-200 transition-all duration-200"
                  dangerouslySetInnerHTML={{ __html: skillContent }}
                />
              );
            })}
          </div>
        </motion.section>
      )}

      {/* Projects */}
      {!istailored && resumeData?.projects?.length > 0 && (
        <motion.section
          className="bg-white rounded-xl p-5 border border-gray-200"
          variants={itemVariants}
        >
          <h2 className="text-lg font-bold mb-4 text-gray-800 flex items-center">
            <div className="bg-gray-100 p-2 rounded-lg mr-3">
              <DocumentTextIcon className="w-5 h-5 text-gray-700" />
            </div>
            Projects
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resumeData.projects.map((proj, i) => (
              <div
                key={i}
                className="bg-gray-50 p-4 rounded-lg border border-gray-200"
              >
                {proj.title && (
                  <h3 className="font-bold text-gray-800">{proj.title}</h3>
                )}
                {proj.description && (
                  <p className="text-gray-700 mt-2 text-sm">
                    {proj.description}
                  </p>
                )}

                {proj.technologies?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {proj.technologies.map((tech, idx) => (
                      <span
                        key={idx}
                        className="text-xs bg-gray-200 text-gray-700 px-2.5 py-1 rounded-full"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.section>
      )}

      {/* Certifications */}
      {!istailored && resumeData?.certifications?.length > 0 && (
        <motion.section
          className="bg-white rounded-xl p-5 border border-gray-200"
          variants={itemVariants}
        >
          <h2 className="text-lg font-bold mb-4 text-gray-800 flex items-center">
            <div className="bg-gray-100 p-2 rounded-lg mr-3">
              <TrophyIcon className="w-5 h-5 text-gray-700" />
            </div>
            Certifications
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resumeData.certifications.map((cert, i) => (
              <div
                key={i}
                className="bg-gray-50 p-4 rounded-lg border border-gray-200"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-gray-800">{cert.title}</h3>
                    {cert.institution && (
                      <p className="text-sm text-gray-700 mt-1">
                        <BuildingOfficeIcon className="w-4 h-4 inline mr-1.5 text-gray-600" />
                        {cert.institution}
                      </p>
                    )}
                  </div>

                  {(cert.from || cert.to) && (
                    <div className="text-xs font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full flex items-center">
                      <CalendarIcon className="w-3 h-3 mr-1" />
                      {cert.from}
                      {cert.from && cert.to && " - "}
                      {cert.to}
                    </div>
                  )}
                </div>

                {cert?.description && (
                  <p className="text-gray-600 mt-2 text-sm border-t border-gray-200 pt-2">
                    {cert.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </motion.section>
      )}

      {/* Achievements */}
      {!istailored && resumeData?.achievements?.length > 0 && (
        <motion.section
          className="bg-white rounded-xl p-5 border border-gray-200"
          variants={itemVariants}
        >
          <h2 className="text-lg font-bold mb-4 text-gray-800 flex items-center">
            <div className="bg-gray-100 p-2 rounded-lg mr-3">
              <TrophyIcon className="w-5 h-5 text-gray-700" />
            </div>
            Achievements
          </h2>

          <ul className="space-y-3 list-disc pl-5 text-sm text-gray-700">
            {resumeData?.achievements?.map((ach, i) => (
              <li key={i}>{ach}</li>
            ))}
          </ul>
        </motion.section>
      )}

      {/* Custom Sections */}
      {customSectionsData?.length > 0 &&
        customSectionsData?.some((section) => section.title) && (
          <motion.section
            className="bg-white rounded-xl p-5 border border-gray-200"
            variants={itemVariants}
          >
            <h2 className="text-lg font-bold mb-4 text-gray-800 flex items-center">
              <div className="bg-gray-100 p-2 rounded-lg mr-3">
                <DocumentTextIcon className="w-5 h-5 text-gray-700" />
              </div>
              Custom Sections
            </h2>

            <div className="space-y-5">
              {customSectionsData.map(
                (section, i) =>
                  section.title && (
                    <div
                      key={i}
                      className="bg-gray-50 p-4 rounded-lg border border-gray-200"
                    >
                      <h3 className="font-bold text-gray-800 mb-3 pb-2 border-b border-gray-200">
                        {section.title}
                      </h3>

                      {section.items?.length > 0 ? (
                        <ul className="space-y-3">
                          {section.items.map((item, idx) => (
                            <li key={idx} className="flex items-start">
                              <CheckBadgeIcon className="w-5 h-5 text-gray-600 mr-2 flex-shrink-0 mt-0.5" />

                              {typeof item === "string" ? (
                                <span className="text-gray-700">{item}</span>
                              ) : (
                                <div className="text-sm">
                                  {item.name && (
                                    <span className="font-medium text-gray-800">
                                      {item.name}
                                    </span>
                                  )}
                                  {item.location && (
                                    <span className="text-gray-700">
                                      {" "}
                                      - {item.location}
                                    </span>
                                  )}
                                  {(item.startDate || item.endDate) && (
                                    <div className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full inline-flex items-center mt-1 ml-2">
                                      <CalendarIcon className="w-3 h-3 mr-1" />
                                      {item.startDate || ""}{" "}
                                      {item.startDate && item.endDate && "-"}{" "}
                                      {item.endDate || ""}
                                    </div>
                                  )}
                                  {item.description && (
                                    <p className="mt-1.5 text-gray-600 bg-white p-2 rounded border border-gray-200">
                                      {item.description}
                                    </p>
                                  )}
                                </div>
                              )}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-gray-500 text-sm">
                          No items available
                        </p>
                      )}
                    </div>
                  )
              )}
            </div>
          </motion.section>
        )}
      {/* Others Section */}
      {!istailored && resumeData?.others?.length > 0 && (
        <motion.section
          className="bg-white rounded-xl p-5 border border-gray-200"
          variants={itemVariants}
        >
          <h2 className="text-lg font-bold mb-4 text-gray-800 flex items-center">
            <div className="bg-gray-100 p-2 rounded-lg mr-3">
              <DocumentTextIcon className="w-5 h-5 text-gray-700" />
            </div>
            Other Activities
          </h2>

          <div className="space-y-4">
            {resumeData.others.map((item, i) => (
              <div
                key={i}
                className="bg-gray-50 p-4 rounded-lg border border-gray-200"
              >
                {item.title && (
                  <h3 className="font-bold text-gray-800 mb-2 flex items-start">
                    <CheckBadgeIcon className="w-5 h-5 text-gray-600 mr-2 flex-shrink-0 mt-0.5" />
                    {item.title}
                  </h3>
                )}
                {item.content && (
                  <p className="text-gray-700 text-sm ml-7">{item.content}</p>
                )}
              </div>
            ))}
          </div>
        </motion.section>
      )}
    </motion.div>
  );
};

export default ResumeDisplay;
