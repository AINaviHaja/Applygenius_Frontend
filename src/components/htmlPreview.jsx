import React from "react";
import moment from "moment";

const HtmlPreview = (resumeData, userProfileInfo, appliedJob) => {
  // console.log(userProfileInfo, "check template profile info data");
  // console.log(resumeData, "check resume data preview");
  // const name = templateName ? templateName : "htmltemplate";
  const templateName = resumeData?.templatename || "htmltemplate";
  // console.log(templateName, resumeData?.templatename, "check template name");
  return fetch(`/templates/${templateName}.html`)
    .then((response) => response.text()) // Fetch HTML Template
    .then((html) => {
      console.log("HTML Template Loaded");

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

      //CHECK VARIABLE
      const checktype = (field) => {
        return typeof field === "string";
      };
      //GET INITIALS
      const getInitials = (firstName, lastName) => {
        const firstInitial = firstName?.charAt(0)?.toUpperCase() || "";
        const lastInitial = lastName?.charAt(0)?.toUpperCase() || "";
        return firstInitial + lastInitial;
      };
      //NAME SECTION
      const name =
        (resumeData?.firstName || userProfileInfo?.profile?.firstName || "") +
        " " +
        (resumeData?.lastName || userProfileInfo?.profile?.lastName || "");

      //JOB TITLE SECTION
      const jobTitle =
        templateName == "Basic"
          ? `<span lang="EN-US"><span lang="EN-GB"> | <Strong>${
              resumeData?.appliedJobTitle || appliedJob
            }</Strong></span></span>`
          : templateName == "Modern"
          ? `<span lang="EN-GB">${
              resumeData?.appliedJobTitle || appliedJob
            }</span>`
          : templateName == "Bold"
          ? `<span lang="EN-US"> | <Strong>${
              resumeData?.appliedJobTitle || appliedJob
            }</Strong></span>`
          : `${resumeData?.appliedJobTitle || appliedJob}` || "";
      //LOCATION SECTION
      const islocationString = checktype(userProfileInfo?.profile?.location);
      const location =
        templateName == "Basic"
          ? (resumeData?.location?.city ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[0])) &&
            (resumeData?.location?.country ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[1]))
            ? `<span lang="EN-US"><span lang="EN-GB">${
                (resumeData?.location?.city ||
                  (islocationString &&
                    userProfileInfo?.profile?.location?.split(",")?.[0])) +
                "," +
                (resumeData?.location?.country ||
                  (islocationString &&
                    userProfileInfo?.profile?.location?.split(",")?.[1]))
              }  </span></span>`
            : resumeData?.location?.city ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[0]) ||
              resumeData?.location?.country ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[1])
            ? `<span lang="EN-US"><span lang="EN-GB">${
                resumeData?.location?.city ||
                (islocationString &&
                  userProfileInfo?.profile?.location?.split(",")?.[0]) ||
                "" + " " + resumeData?.location?.country ||
                (islocationString &&
                  userProfileInfo?.profile?.location?.split(",")?.[1]) ||
                ""
              }</span></span>`
            : ""
          : templateName == "Modern"
          ? (resumeData?.location?.city ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[0])) &&
            (resumeData?.location?.country ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[1]))
            ? `<p class="TextLeft"><span lang="EN-US">${
                (resumeData?.location?.city ||
                  (islocationString &&
                    userProfileInfo?.profile?.location?.split(",")?.[0])) +
                "," +
                (resumeData?.location?.country ||
                  (islocationString &&
                    userProfileInfo?.profile?.location?.split(",")?.[1]))
              }</span></p>`
            : resumeData?.location?.city ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[0]) ||
              resumeData?.location?.country ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[1])
            ? `<p class="TextLeft"><span lang="EN-US">${
                resumeData?.location?.city ||
                (islocationString &&
                  userProfileInfo?.profile?.location?.split(",")?.[0]) ||
                "" + " " + resumeData?.location?.country ||
                (islocationString &&
                  userProfileInfo?.profile?.location?.split(",")?.[1]) ||
                ""
              }</span></p>`
            : ""
          : templateName == "Bold"
          ? (resumeData?.location?.city ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[0])) &&
            (resumeData?.location?.country ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[1]))
            ? `<p class="TextLeft"><span lang="EN-US">${
                (resumeData?.location?.city ||
                  (islocationString &&
                    userProfileInfo?.profile?.location?.split(",")?.[0])) +
                "," +
                (resumeData?.location?.country ||
                  (islocationString &&
                    userProfileInfo?.profile?.location?.split(",")?.[1]))
              }  </span></p>`
            : resumeData?.location?.city ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[0]) ||
              resumeData?.location?.country ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[1])
            ? `<p class="TextLeft"><span lang="EN-US">${
                resumeData?.location?.city ||
                (islocationString &&
                  userProfileInfo?.profile?.location?.split(",")?.[0]) ||
                "" + " " + resumeData?.location?.country ||
                (islocationString &&
                  userProfileInfo?.profile?.location?.split(",")?.[1]) ||
                ""
              }</span></p>`
            : ""
          : (resumeData?.location?.city ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[0])) &&
            (resumeData?.location?.country ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[1]))
          ? `<span lang="EN-US">${
              (resumeData?.location?.city ||
                (islocationString &&
                  userProfileInfo?.profile?.location?.split(",")?.[0])) +
              "," +
              (resumeData?.location?.country ||
                (islocationString &&
                  userProfileInfo?.profile?.location?.split(",")?.[1]))
            }</span>`
          : resumeData?.location?.city ||
            (islocationString &&
              userProfileInfo?.profile?.location?.split(",")?.[0]) ||
            resumeData?.location?.country ||
            (islocationString &&
              userProfileInfo?.profile?.location?.split(",")?.[1])
          ? `<span lang="EN-US">${
              resumeData?.location?.city ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[0]) ||
              "" + " " + resumeData?.location?.country ||
              (islocationString &&
                userProfileInfo?.profile?.location?.split(",")?.[1]) ||
              ""
            }</span>`
          : "";

      //EMAIL SECTION
      const email =
        templateName == "Basic"
          ? `<span lang="EN-US"><span lang="EN-GB"> | <a href=${resumeData?.email}>${resumeData?.email}</a></span></span>`
          : templateName == "Modern"
          ? `<p class="TextLeft"><span lang="EN-GB"><a href=${resumeData?.email}>${resumeData?.email}</a></span></p>`
          : templateName == "Bold"
          ? `<span lang="EN-US"> | <a href=${resumeData?.email}>${resumeData?.email}</a></span>`
          : `<a>${resumeData?.email}</a>` || "";

      //PHONE NUMBER SECTION
      const phoneNumber =
        (templateName == "Basic"
          ? `<span lang="EN-US"><span lang="EN-GB"> | ${
              resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber
            }</span></span>`
          : templateName == "Modern"
          ? `<p class="TextLeft"><span lang="EN-GB">${
              resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber
            }</span></p>`
          : templateName == "Bold"
          ? `<span lang="EN-GB"> | ${
              resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber
            }  </span>`
          : `${
              resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber
            }`) || "";

      //LINKEDIN SECTION
      const linkedin =
        templateName == "Basic"
          ? `<span lang="EN-US"><span lang="EN-GB"> | ${
              resumeData?.linkedinProfile ||
              userProfileInfo?.profile?.linkedinProfile ||
              ""
            }</span></span>`
          : templateName == "Modern"
          ? `<p class="TextLeft"><span lang="EN-GB">${
              resumeData?.linkedinProfile ||
              userProfileInfo?.profile?.linkedinProfile ||
              ""
            }</span></p>`
          : templateName == "Bold"
          ? `<span lang="EN-GB"> | ${
              resumeData?.linkedinProfile ||
              userProfileInfo?.profile?.linkedinProfile ||
              ""
            }</span>`
          : `${
              resumeData?.linkedinProfile ||
              userProfileInfo?.profile?.linkedinProfile ||
              ""
            }</a>`;

      // ✅ EXPERIENCE SECTION
      const experienceHtml = resumeData?.experience?.length
        ? templateName == "Basic"
          ? `<div style='border:none;border-bottom:solid #EA4E4E 6.0pt;padding:0cm 0cm 1.0pt 0cm'><h3><span lang="EN-US">Experience</span></h3></div>
      ${resumeData.experience
        .map(
          (exp) => `
          <h4><Strong><span lang="EN-US"><span lang="EN-GB">${
            exp.position || ""
          }</span></span>${
            exp?.companyName && "<span lang=EN-GB> ● </span>"
          }<span lang="EN-US"><span lang="EN-GB">${
            exp?.companyName || ""
          }</span></span>
                ${(exp?.from || exp.to) && "<span lang=EN-GB> ● </span>"}
                <span lang="EN-US"><span lang="EN-GB">${
                  formatDateExp(exp?.from, exp?.to) || ""
                }  ${exp?.from && exp?.to && " - "} ${
            formatDateExp(exp?.to) || "Present"
          }</span></span></Strong>
            </h4>
             ${exp.keyAchievements
               .map(
                 (item) =>
                   `<p class="MsoNormal"><span lang="EN-GB" style="color:black;">${item}</span></p>`
               )
               .join("")}`
        )
        .join("")}`
          : templateName == "Modern"
          ? `<td width="479" colspan="3" valign="top" style="width: 359.45pt;border: none;border-bottom: solid #648276 1pt;padding: 0cm 7.1pt 0cm 7.1pt;height: 184.4pt;">
            <h2><span lang="EN-GB">Experience</span></h2>
            ${resumeData.experience
              .map(
                (exp) => `
                <div>
                <p class="SmallText"><span lang="EN-US">${
                  formatDateExp(exp?.from, exp?.to) || ""
                }  ${exp?.from && exp?.to && " - "} ${
                  formatDateExp(exp?.to) || "Present"
                }</span></p>
            <p class="TextRight">
              <span lang="EN-US" style="font-weight:bold">${
                exp.position || ""
              }</span>
              ${
                exp.position &&
                exp?.companyName &&
                `<span lang="EN-US" style="font-family: Wingdings; color: black"> ●</span>`
              }
              <span lang="EN-GB" ></span><span lang="EN-US" style="font-weight:bold">${
                exp?.companyName || ""
              }</span>
            </p>
            ${
              exp?.keyAchievements?.length
                ? exp.keyAchievements
                    .map(
                      (item) => `
                  <p class="MsoNormal" style="line-height: 107%"><span style="font-size: 11pt; line-height: 107%"><span lang="EN-US" style="font-family: Wingdings; color: #648276">●</span>  ${item}</span></p>
                 `
                    )
                    .join("")
                : "<p>No key achievements provided.</p>"
            }
            <p class="MsoNormal"><span lang="EN-US">&nbsp;</span></p>
                </div>`
              )
              .join("")}
          </td>`
          : templateName == "Bold"
          ? `<div style="border-top: solid #262626 3pt;border-left: none;border-bottom: solid #7f7f7f 1pt;border-right: none;padding: 5pt 0cm 5pt 0cm;">
          <h1><span lang="EN-GB">Experience</span></h1>
  </div>
  ${resumeData.experience
    .map(
      (exp) => `
      <div>
      <p class="MsoNormal"><span lang="EN-US" style="font-weight:bold">${
        exp?.companyName || ""
      }</span></p>
        <p class="MsoNormal"><span lang="EN-US" style="font-weight:bold">${
          exp.position || ""
        } ${(exp?.from || exp?.to) && exp.position && "|"} ${
        formatDateExp(exp?.from, exp?.to) || ""
      }  ${exp?.from && exp?.to && " to "} ${
        formatDateExp(exp?.to) || "Present"
      }</span></p>

        ${
          exp?.keyAchievements?.length
            ? exp.keyAchievements
                .map(
                  (item) => `
                  <p class="MsoListBullet"><span lang="EN-US" style="font-family: Wingdings; color: #e3ab47">●</span>${item}</p>`
                )
                .join("")
            : "<p>No key achievements provided.</p>"
        }
<br/>
        
      </div>`
    )
    .join("")}`
          : `<h2 class="section-title">EXPERIENCE</h2>
          <hr />
          ${resumeData.experience
            .map(
              (exp) => `
    <div class="experience-item"><h3><strong>${exp?.position || ""} ${
                exp?.companyName && "|"
              } ${exp?.companyName || ""}</strong>
        <span class="experience-dates">${
          formatDateExp(exp?.from, exp?.to) || ""
        }  ${exp?.from && exp?.to && " to "} ${
                exp?.to
                  ? formatDateExp(exp?.to)
                  : exp?.from || exp?.to != "Present"
                  ? "to Present"
                  : "Present"
              }</span>
      </h3>
      <p>${exp?.description || ""}</p>
      <ul>
         ${
           exp?.keyAchievements?.length
             ? `<ul class="bullet-list">${exp.keyAchievements
                 .map((item) => `<li>${item}</li>`)
                 .join("")}</ul>`
             : "<p>No key achievements provided.</p>"
         }
      </ul>
    </div>`
            )
            .join("")}<br />
      `
        : "<p>No experience added yet.</p>";

      // ✅ EDUCATION SECTION
      const educationHtml =
        resumeData?.education?.length > 0 &&
        (templateName == "Basic"
          ? `
          <div style="border: none;border-bottom: solid #ea4e4e 6pt;padding: 0cm 0cm 1pt 0cm;">
              <h3><span lang="EN-US"><span lang="EN-GB">Education</span></span></h3>
            </div>
            ${resumeData.education
              .map(
                (edu) => `
                <h4><Strong><span lang="EN-US"><span lang="EN-GB">${
                  edu?.degree || ""
                }</span></span>${
                  (edu.from || edu.to) && "<span lang=EN-GB> ● </span>"
                }
                <span lang="EN-US"><span lang="EN-GB">${
                  formatDateExp(edu?.from, "education") || ""
                } ${edu?.from && edu?.to ? " to " : ""} ${
                  formatDateExp(edu?.to, "", "education") || ""
                }</span></span>${
                  edu?.institution && "<span lang=EN-GB> ● </span>"
                }
                <span lang="EN-US"><span lang="EN-GB">${
                  edu?.institution || ""
                }</span></span></Strong></h4>
            <p class="MsoNormal"><span lang="EN-US" style="color:black;"><span lang="EN-GB">${
              edu?.description || ""
            }</span></span></p> 
              `
              )
              .join("")}`
          : templateName == "Modern"
          ? `<td width="240" colspan="2" valign="top" style="width: 180.05pt;border: none;border-right: solid #648276 2.25pt;padding: 0cm 7.1pt 0cm 7.1pt;height: 184.4pt;">
            <h1><span lang="EN-GB">Education</span></h1>
            ${resumeData.education
              .map(
                (edu) => `
                <div>
                <p class="TextLeft"><span lang="EN-GB">${
                  edu?.institution || ""
                }</span></p>
            <p class="TextLeft"><span lang="EN-US">${
              edu?.degree || " "
            }</span></p>
            <p class="TextLeft"><span lang="EN-US">${
              formatDateExp(edu?.from, "", "education") || ""
            } ${edu?.from && edu?.to ? " to " : ""} ${
                  formatDateExp(edu?.to, "", "education") || ""
                }</span></p>
                <p class="TextLeft"><span lang="EN-US">${
                  edu?.description || ""
                }</span></p>
            <p class="MsoNormal"><span lang="EN-US">&nbsp;</span></p>
            <p class="MsoNormal"><span lang="EN-GB">&nbsp;</span></p>
            </div>`
              )
              .join("")}
            
          </td>`
          : templateName == "Bold"
          ? `<div><div style="border-top: solid #262626 3pt;border-left: none;border-bottom: solid #7f7f7f 1pt;border-right: none;padding: 5pt 0cm 5pt 0cm;">
        <h1><span lang="EN-GB">Education</span></h1>
      </div>
${resumeData.education
  .map(
    (edu) => `
                <p class="MsoNormal"><b><span lang="EN-US">${
                  edu?.institution || ""
                }</span></b>
                <span lang="EN-US">${edu?.institution && "<br />"}<b>${
      edu?.degree || " "
    }</b> ${(edu?.from || edu?.to) && edu?.degree && "|"} ${
      formatDateExp(edu?.from, "", "education") || ""
    } ${edu?.from && edu?.to ? " to " : ""} ${
      formatDateExp(edu?.to, "", "education") || ""
    }</span>
        <span lang="EN-US">${edu?.description || ""}</span></p>
    `
  )
  .join("")}
      </div>`
          : `
          <h2 class="section-title">EDUCATION</h2>
          <hr/>
          ${resumeData.education
            .map(
              (edu) => `
      <div class="education-item">
        <div class="education-details">
          <p><strong>${edu?.degree || ""}</strong> ${edu?.institution || ""}</p>
          <span class="education-dates">${
            formatDateExp(edu?.from, "", "education") || ""
          } ${edu?.from && edu?.to ? " to " : ""} ${
                formatDateExp(edu?.to, "", "education") || ""
              }</span>
        </div>
        <p>${edu?.description || ""}</p></div>`
            )
            .join("")}<br />
      `);
      // : "<p>No education details available.</p>";
      // console.log(templateName, "check resume data skills");
      // ✅ SKILLS SECTION
      const skillsHtml = resumeData?.skills?.length
        ? templateName == "Basic"
          ? `<div style='border:none;border-bottom:solid #EA4E4E 6.0pt;padding:0cm 0cm 1.0pt 0cm'>
  <h3><span lang=EN-US><span lang=EN-GB>Skills</span></span></h3>
  </div>
   ${resumeData.skills
     .map(
       (skill) =>
         `<p class=MsoNormal><span lang=EN-US style="color:black;">${
           skill?.name == undefined ? skill : skill?.name || ""
         }</span></p>`
     )
     .join("")}`
          : templateName == "Modern"
          ? ` 
    ${resumeData.skills
      .map(
        (skill) =>
          `<p class=TextLeft><span lang=EN-GB>${
            skill?.name == undefined ? skill : skill?.name || ""
          }</span></p>`
      )
      .join("")}
  
  `
          : templateName == "Bold"
          ? `<div style="border-top: solid #262626 3pt;border-left: none;border-bottom: solid #7f7f7f 1pt;border-right: none;padding: 5pt 0cm 5pt 0cm;">
        <h1><span lang="EN-GB">Skills</span></h1>
      </div>
      <div class="skills-container">
            ${resumeData.skills
              .map(
                (skill) =>
                  `<div class="skills-column"><p class="MsoNormal" style="font-weight: normal;"><span lang="EN-US">${
                    skill?.name == undefined ? skill : skill?.name || ""
                  }</span></p></div>`
              )
              .join("")}
          </div>`
          : `
          <h2 class="section-title">SKILLS</h2>
          <hr/>
          <div class="skills-container">
          ${resumeData.skills
            .map(
              (skill) =>
                `<ul class="bullet-list">
                <li>${skill?.name == undefined ? skill : skill?.name || ""}</li>
                </ul>`
            )
            .join("")}
          </div>
          <br />
      `
        : "";

      // ✅ Replace Placeholders in HTML Template
      let processedHtml = html
        .replace(
          /{{initials}}/g,
          getInitials(
            resumeData?.firstName || userProfileInfo?.profile?.firstName,
            resumeData?.lastName || userProfileInfo?.profile?.lastName
          )
        )
        .replace(/{{name}}/g, name)
        .replace(
          /{{jobTitle}}/g,
          (resumeData?.appliedJobTitle && jobTitle) || ""
        )
        .replace(/{{location}}/g, location)
        .replace(
          /{{phoneNumber}}/g,
          ((resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber) &&
            phoneNumber) ||
            ""
        )
        .replace(/{{email}}/g, (resumeData?.email && email) || "")
        .replace(
          /{{linkedin}}/g,
          ((resumeData?.linkedinProfile ||
            userProfileInfo?.profile?.linkedinProfile) &&
            linkedin) ||
            ""
        )
        .replace(/{{summary}}/g, resumeData?.summary || "")
        .replace(
          /{{experience}}/g,
          (resumeData?.experience?.length > 0 && experienceHtml) || ""
        ) // Inject Experience
        .replace(
          /{{education}}/g,
          (resumeData?.education?.length > 0 && educationHtml) || ""
        ) // Inject Education
        .replace(
          /{{skills}}/g,
          (resumeData?.skills?.length > 0 && skillsHtml) || ""
        )
        .replace(
          /{{customsections}}/g,
          resumeData?.customSections?.length > 0
            ? templateName === "Basic"
              ? resumeData.customSections
                  .map(
                    (section) => `
          <div style="border: none;border-bottom: solid #ea4e4e 6pt;padding: 0cm 0cm 1pt 0cm;">
            <h3><span lang="EN-US"><span lang="EN-GB">${
              section?.title || ""
            }</span></span></h3>
          </div>
          ${
            section?.items?.length
              ? section.items
                  .map((item) => {
                    const hasHeader =
                      item?.name ||
                      item?.location ||
                      item?.startDate ||
                      item?.endDate;
                    const dateRange = `${
                      formatDateExp(item?.startDate, item?.endDate) || ""
                    }${item?.startDate && item?.endDate ? " to " : ""}${
                      formatDateExp(item?.endDate) || ""
                    }`;
                    return `
                      <p class="MsoListBullet">
                        <span lang="EN-US" style="font-family: Wingdings; color: #ea4e4e">●</span>
                        <span lang="EN-GB">
                          ${
                            hasHeader
                              ? `<strong>${item?.name || ""}</strong>${
                                  item?.name && item?.location ? " | " : ""
                                }<strong>${item?.location || ""}</strong>${
                                  item?.location &&
                                  (item?.startDate || item?.endDate)
                                    ? " | "
                                    : ""
                                }${dateRange}`
                              : item?.description || "No details provided."
                          }
                        </span>
                      </p>
                      ${
                        hasHeader
                          ? `<p class="MsoNormal">${
                              item?.description || ""
                            }</p>`
                          : ""
                      }
                    `;
                  })
                  .join("")
              : "<p>No items available.</p>"
          }`
                  )
                  .join("")
              : templateName === "Modern"
              ? `<td width="479" colspan="3" valign="top" style="width: 359.45pt;border: none;height: 118.75pt;vertical-align: top;">
        ${resumeData.customSections
          .map(
            (section) => `
            <div style="border-bottom: solid #648276 1pt; padding-bottom: 10px; margin-bottom: 10px;">
              <div style=" padding: 0cm 7.1pt 0cm 7.1pt;">
                <h2><span lang="EN-GB">${section?.title || ""}</span></h2>
                ${
                  section.items?.length
                    ? section.items
                        .map((item) => {
                          const hasHeader =
                            item?.name ||
                            item?.location ||
                            item?.startDate ||
                            item?.endDate;
                          const dateRange = `${
                            formatDateExp(item?.startDate, item?.endDate) || ""
                          }${item?.startDate && item?.endDate ? "-" : ""}${
                            formatDateExp(item?.endDate) || ""
                          }`;
                          return `
                            <p class="MsoListBullet">
                              <span lang="EN-US" style="font-family: Wingdings; color: #648276">●</span>
                              <span lang="EN-GB"class="MsoNormal" >
                                ${
                                  hasHeader
                                    ? `<b>${item?.name || ""}</b> ${
                                        item?.name && item?.location ? "|" : ""
                                      } ${item?.location || ""} ${
                                        item?.location &&
                                        (item?.startDate || item?.endDate)
                                          ? "|"
                                          : ""
                                      } ${dateRange}`
                                    : `<span style="font-size: 11pt; line-height: 107%">
                                      ${
                                        item?.description ||
                                        "No details provided."
                                      }
                                    </span>`
                                }
                              </span>
                            </p>
                            ${
                              hasHeader
                                ? `<span class="MsoNormal" style="font-size: 11pt; line-height: 107%">${
                                    item?.description || ""
                                  }</span>`
                                : ""
                            }
                          `;
                        })
                        .join("")
                    : "<p>No items available.</p>"
                }
              </div>
            </div>
          `
          )
          .join("")}
      </td>`
              : templateName === "Bold"
              ? resumeData.customSections
                  .map((section) => {
                    return `
          <div style="border-top: solid #262626 3pt; border-bottom: solid #7f7f7f 1pt; padding: 5pt 0;">
            <h1><span lang="EN-GB">${section?.title || ""}</span></h1>
          </div>
          ${
            section.items?.length
              ? section.items
                  .map((item) => {
                    const hasHeader =
                      item?.name ||
                      item?.location ||
                      item?.startDate ||
                      item?.endDate;
                    const dateRange = `${
                      formatDateExp(item?.startDate, item?.endDate) || ""
                    }${item?.startDate && item?.endDate ? " - " : ""}${
                      formatDateExp(item?.endDate) || ""
                    }`;
                    return `
                      <p class="MsoListBullet">
                        <span lang="EN-US" style="font-family: Wingdings; color: #e3ab47">●</span>
                        <span lang="EN-GB">
                          ${
                            hasHeader
                              ? `<strong>${item?.name || ""}</strong> ${
                                  item?.name && item?.location ? "|" : ""
                                } <strong>${item?.location || ""}</strong> ${
                                  item?.location &&
                                  (item?.startDate || item?.endDate)
                                    ? "|"
                                    : ""
                                } ${dateRange}`
                              : item?.description || "No details provided."
                          }
                        </span>
                      </p>
                      ${
                        hasHeader
                          ? `<p class="MsoNormal">${
                              item?.description || ""
                            }</p>`
                          : ""
                      }
                    `;
                  })
                  .join("")
              : "<p>No items available.</p>"
          }`;
                  })
                  .join("")
              : resumeData.customSections
                  .map(
                    (section) => `
          <h2 class="section-title">${section?.title || ""}</h2>
          <hr/>
          ${
            section.items?.length
              ? section.items
                  .map((item) => {
                    const hasHeader =
                      item?.name ||
                      item?.location ||
                      item?.startDate ||
                      item?.endDate;
                    const dateRange = `${
                      formatDateExp(item?.startDate, item?.endDate) || ""
                    }${item?.startDate && item?.endDate ? " - " : ""}${
                      formatDateExp(item?.endDate) || ""
                    }`;

                    return hasHeader
                      ? `
     <div class="education-details">
          <p><strong>${item?.name || ""}</strong> ${
                          item?.name && item?.location ? " | " : ""
                        }
          ${item?.location || ""}
          </p>
          <span class="education-dates"> ${dateRange}</span>
        </div>

        <p>${item?.description || ""}</p>
      
    `
                      : `
      <ul class="bullet-list">
        <li>${item?.description || "No details provided."}</li>
      </ul>
    `;
                  })
                  .join("")
              : "<p>No items available.</p>"
          }
          <br />`
                  )
                  .join("")
            : ""
        ); // Inject Skills
      // console.log(processedHtml, "Generated HTML Preview");

      return processedHtml;
    })
    .catch((error) => {
      // console.log("Error loading template:", error);
      return "<p>Error generating resume preview.</p>";
    });
};

export default HtmlPreview;
