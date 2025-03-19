import React from "react";

const HtmlPreview = (resumeData, userProfileInfo, templateName) => {
  console.log(userProfileInfo, "check template profile info data");
  // console.log(resumeData, "check resume data preview");
  const name = templateName ? templateName : "htmltemplate";
  return fetch(`/templates/${name}.html`)
    .then((response) => response.text()) // Fetch HTML Template
    .then((html) => {
      // console.log(html, "HTML Template Loaded");
      //NAME SECTION
      const name =
        (resumeData?.firstName || userProfileInfo?.profile?.firstName || "") +
        " " +
        (resumeData?.lastName || userProfileInfo?.profile?.lastName || "");

      //JOB TITLE SECTION
      const jobTitle =
        templateName == "Basic"
          ? ``
          : templateName == "Modern"
          ? `<span lang="EN-GB">${resumeData?.appliedJobTitle}</span>`
          : templateName == "Bold"
          ? `<span lang="EN-US"
          > | <Strong>${resumeData?.appliedJobTitle}</Strong>
           </span
        >`
          : `${resumeData?.appliedJobTitle}` || "";
      //LOCATION SECTION
      const location =
        templateName == "Basic"
          ? ``
          : templateName == "Modern"
          ? (resumeData?.location?.city ||
              userProfileInfo?.profile?.location?.split(",")?.[0]) &&
            (resumeData?.location?.country ||
              userProfileInfo?.profile?.location?.split(",")?.[1])
            ? `<p class="TextLeft"><span lang="EN-US">${
                (resumeData?.location?.city ||
                  userProfileInfo?.profile?.location?.split(",")?.[0]) +
                "," +
                (resumeData?.location?.country ||
                  userProfileInfo?.profile?.location?.split(",")?.[1])
              }</span></p>`
            : resumeData?.location?.city ||
              userProfileInfo?.profile?.location?.split(",")?.[0] ||
              resumeData?.location?.country ||
              userProfileInfo?.profile?.location?.split(",")?.[1]
            ? `<p class="TextLeft"><span lang="EN-US">${
                resumeData?.location?.city ||
                userProfileInfo?.profile?.location?.split(",")?.[0] ||
                "" + " " + resumeData?.location?.country ||
                userProfileInfo?.profile?.location?.split(",")?.[1] ||
                ""
              }</span></p>`
            : ""
          : templateName == "Bold"
          ? (resumeData?.location?.city ||
              userProfileInfo?.profile?.location?.split(",")?.[0]) &&
            (resumeData?.location?.country ||
              userProfileInfo?.profile?.location?.split(",")?.[1])
            ? `<p class="TextLeft"><span lang="EN-US">${
                (resumeData?.location?.city ||
                  userProfileInfo?.profile?.location?.split(",")?.[0]) +
                "," +
                (resumeData?.location?.country ||
                  userProfileInfo?.profile?.location?.split(",")?.[1])
              }  </span
        ></p>`
            : resumeData?.location?.city ||
              userProfileInfo?.profile?.location?.split(",")?.[0] ||
              resumeData?.location?.country ||
              userProfileInfo?.profile?.location?.split(",")?.[1]
            ? `<p class="TextLeft"><span lang="EN-US">${
                resumeData?.location?.city ||
                userProfileInfo?.profile?.location?.split(",")?.[0] ||
                "" + " " + resumeData?.location?.country ||
                userProfileInfo?.profile?.location?.split(",")?.[1] ||
                ""
              }</span></p>`
            : ""
          : (resumeData?.location?.city ||
              userProfileInfo?.profile?.location?.split(",")?.[0]) &&
            (resumeData?.location?.country ||
              userProfileInfo?.profile?.location?.split(",")?.[1])
          ? `<span lang="EN-US">${
              (resumeData?.location?.city ||
                userProfileInfo?.profile?.location?.split(",")?.[0]) +
              "," +
              (resumeData?.location?.country ||
                userProfileInfo?.profile?.location?.split(",")?.[1])
            }</span>`
          : resumeData?.location?.city ||
            userProfileInfo?.profile?.location?.split(",")?.[0] ||
            resumeData?.location?.country ||
            userProfileInfo?.profile?.location?.split(",")?.[1]
          ? `<span lang="EN-US">${
              resumeData?.location?.city ||
              userProfileInfo?.profile?.location?.split(",")?.[0] ||
              "" + " " + resumeData?.location?.country ||
              userProfileInfo?.profile?.location?.split(",")?.[1] ||
              ""
            }</span>`
          : "";

      //EMAIL SECTION
      const email =
        templateName == "Basic"
          ? ``
          : templateName == "Modern"
          ? `<p class="TextLeft">
              <span lang="EN-GB"><a href=${resumeData?.email}
            >${resumeData?.email}</a
          ></span>
            </p>`
          : templateName == "Bold"
          ? `<span lang="EN-US"
          > | <a href=${resumeData?.email}
            >${resumeData?.email}</a
          >
           </span
        >`
          : `<span class="icon">✉️</span><a>${resumeData?.email}</a>` || "";

      //PHONE NUMBER SECTION
      const phoneNumber =
        (templateName == "Basic"
          ? ``
          : templateName == "Modern"
          ? `<p class="TextLeft"><span lang="EN-GB">${
              resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber
            }</span></p>`
          : templateName == "Bold"
          ? `<span lang="EN-GB"> | ${
              resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber
            }  </span>`
          : `<span class="icon">📞</span> ${
              resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber
            }`) || "";

      //LINKEDIN SECTION
      const linkedin =
        templateName == "Basic"
          ? ``
          : templateName == "Modern"
          ? `<p class="TextLeft">
              <span lang="EN-GB">${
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
          : `<span class="icon">🔗</span>${
              resumeData?.linkedinProfile ||
              userProfileInfo?.profile?.linkedinProfile ||
              ""
            }</a>`;

      // ✅ EXPERIENCE SECTION
      const experienceHtml = resumeData?.experience?.length
        ? templateName == "Basic"
          ? `<div style='border:none;border-bottom:solid #EA4E4E 6.0pt;padding:0cm 0cm 1.0pt 0cm'>
        <h3><span lang="EN-US">Experience</span></h3>
      </div>
      ${resumeData.experience
        .map(
          (exp) => `
          <h4><span lang=EN-US>${
            exp.position || ""
          }</span><span lang=EN-GB>  </span><span
  lang=EN-US>${
    exp?.companyName || ""
  }</span><span lang=EN-GB> </span><span lang=EN-US>${exp?.from || ""}  ${
            exp?.from && exp?.to && " - "
          } ${exp?.to || "Present"}</span></h4>
            
            ${exp.keyAchievements
              .map(
                (item) => `
                  <p class="MsoNormal">
                    <span style="font-family:Wingdings; color:#EA4E4E;">●</span>
                    <b>${item}</b>
                  </p>
                `
              )
              .join("")}
          `
        )
        .join("")}
    `
          : templateName == "Modern"
          ? `<td
            width="479"
            colspan="3"
            valign="top"
            style="
              width: 359.45pt;
              border: none;
              border-bottom: solid #648276 1pt;
              padding: 0cm 7.1pt 0cm 7.1pt;
              height: 184.4pt;
            "
          >
            <h2><span lang="EN-GB">Experience</span></h2>
            ${resumeData.experience
              .map(
                (exp) => `
                <div>
                <p class="SmallText"><span lang="EN-US">${exp?.from || ""}  ${
                  exp?.from && exp?.to && " - "
                } ${exp?.to || "Present"}</span></p>
            <p class="TextRight">
              <span lang="EN-US">${exp.position || ""}</span
              ><span lang="EN-GB">   </span
              ><span lang="EN-US">${exp?.companyName || ""}</span>
            </p>
            ${
              exp?.keyAchievements?.length
                ? exp.keyAchievements
                    .map(
                      (item) => `
                  <p class="MsoNormal" style="line-height: 107%">
              <span style="font-size: 11pt; line-height: 107%"
                ><span lang="EN-US" style="font-family: Wingdings; color: #000">●</span>  ${item}
              </span>
            </p>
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
          ? `<div style="
    border-top: solid #262626 3pt;
    border-left: none;
    border-bottom: solid #7f7f7f 1pt;
    border-right: none;
    padding: 5pt 0cm 5pt 0cm;">
    <h1><span lang="EN-GB">Experience</span></h1>
  </div>
  ${resumeData.experience
    .map(
      (exp) => `
      <div>
      
        <p class="MsoNormal"><span lang="EN-US">${
          exp?.companyName || ""
        }</span></p>
        <p class="MsoNormal">
          <span lang="EN-US">${exp.position || "Assistant Manager"} ${
        (exp?.from || exp?.to) && exp.position && "|"
      } ${exp?.from || ""}  ${exp?.from && exp?.to && " to "} ${
        exp?.to || "Present"
      }</span>
        </p>

        ${
          exp?.keyAchievements?.length
            ? exp.keyAchievements
                .map(
                  (item) => `
                  <p class="MsoListBullet">
                    <span lang="EN-US" style="font-family: Wingdings; color: #e3ab47">●</span>
                    ${item}.
                  </p>`
                )
                .join("")
            : "<p>No key achievements provided.</p>"
        }
<br/>
        
      </div>`
    )
    .join("")}`
          : `<h2 class="section-title">EXPERIENCE</h2>${resumeData.experience
              .map(
                (exp) => `
    <div class="experience-item">
      <h3>
        <strong>${exp?.position || "N/A"} | ${
                  exp?.companyName || "N/A"
                }</strong>
        <span class="experience-dates">${exp?.from || ""}  ${
                  exp?.from && exp?.to && " to "
                } ${exp?.to || "Present"}</span>
      </h3>
      <p>${exp?.description || ""}</p>
      <ul>
         ${
           exp?.keyAchievements?.length
             ? `<ul class="bullet-list">
              ${exp.keyAchievements.map((item) => `<li>${item}</li>`).join("")}
            </ul>`
             : "<p>No key achievements provided.</p>"
         }
      </ul>
    </div>
  `
              )
              .join("")}<br />
      <hr />`
        : "<p>No experience added yet.</p>";

      // ✅ EDUCATION SECTION
      const educationHtml = resumeData?.education?.length
        ? templateName == "Basic"
          ? `
      <div style='border:none;border-bottom:solid #EA4E4E 6.0pt;padding:0cm 0cm 1.0pt 0cm'>
        <h3><span lang="EN-US">Education</span></h3>
      </div>
      ${resumeData.education
        .map(
          (edu) => `
          <h4>
            <span lang="EN-US">${edu?.degree || ""}</span>
            <span lang="EN-GB"> – </span>
            <span lang="EN-US">${edu?.from || ""} ${
            edu?.from && edu?.to ? " to " : ""
          } ${edu?.to || ""}</span>
            <span lang="EN-GB"> – </span>
            <span lang="EN-US">${edu?.institution || ""}</span>
          </h4>
          <p class="MsoNormal">
            <span lang="EN-US">${edu?.description || ""}</span>
          </p>
          <p class="MsoNormal"><span lang="EN-US">&nbsp;</span></p>
        `
        )
        .join("")}
    `
          : templateName == "Modern"
          ? `<td
            width="240"
            colspan="2"
            valign="top"
            style="
              width: 180.05pt;
              border: none;
              border-right: solid #648276 2.25pt;
              padding: 0cm 7.1pt 0cm 7.1pt;
              height: 184.4pt;
            "
          >
            <h1><span lang="EN-GB">Education</span></h1>
            ${resumeData.education
              .map(
                (edu) => `
                <div>
                <p class="TextLeft">
              <span lang="EN-GB">${edu?.institution || ""}</span>
            </p>
            <p class="TextLeft">
              <span lang="EN-US">${edu?.degree || " "}</span>
            </p>
            <p class="TextLeft"><span lang="EN-US">${edu?.from || ""} ${
                  edu?.from && edu?.to ? " to " : ""
                } ${edu?.to || ""}</span></p>
                <p class="TextLeft">
              <span lang="EN-US">${edu?.description || ""}</span>
            </p>
            <p class="MsoNormal"><span lang="EN-US">&nbsp;</span></p>
            <p class="MsoNormal"><span lang="EN-GB">&nbsp;</span></p>
            </div>
                `
              )
              .join("")}
            
          </td>`
          : templateName == "Bold"
          ? `<div><div
        style="
          border-top: solid #262626 3pt;
          border-left: none;
          border-bottom: solid #7f7f7f 1pt;
          border-right: none;
          padding: 5pt 0cm 5pt 0cm;
        "
      >
        <h1><span lang="EN-GB">Education</span></h1>
      </div>
${resumeData.education
  .map(
    (edu) => `
                <p class="MsoNormal">
        <b><span lang="EN-US">${edu?.institution || ""}</span></b
        ><span lang="EN-US"
          >
          ${edu?.institution && "<br />"}
          
          <b>${edu?.degree || " "}</b> ${
      (edu?.from || edu?.to) && edu?.degree && "|"
    } ${edu?.from || ""} ${edu?.from && edu?.to ? " to " : ""} ${
      edu?.to || ""
    }</span
        >
        <span lang="EN-US">${edu?.description || ""}</span>
      </p>
      
    `
  )
  .join("")}
      
      </div>`
          : `
          <h2 class="section-title">EDUCATION</h2>
          ${resumeData.education
            .map(
              (edu) => `
      <div class="education-item">
        <div class="education-details">
          <p><strong>${edu?.degree || "N/A"}</strong>, ${
                edu?.institution || "N/A"
              }</p>
          <span class="education-dates">${edu?.from || ""} ${
                edu?.from && edu?.to ? " to " : ""
              } ${edu?.to || ""}</span>
        </div>
        <p>${edu?.description || ""}</p>
      </div>
    `
            )
            .join("")}<br />
      <hr />`
        : "<p>No education details available.</p>";
      console.log(templateName, "check resume data skills");
      // ✅ SKILLS SECTION
      const skillsHtml = resumeData?.skills?.length
        ? templateName == "Basic"
          ? `
          <div style='border:none;border-bottom:solid #EA4E4E 6.0pt;padding:0cm 0cm 1.0pt 0cm'>
  <h3><span lang=EN-US><span lang=EN-GB>Skills</span></span></h3>
  </div>
   ${resumeData.skills
     .map(
       (skill) =>
         `<p class=MsoNormal><span lang=EN-US>${
           skill?.name == undefined ? skill : skill?.name || ""
         }</span></p>`
     )
     .join("")}`
          : templateName == "Modern"
          ? ` <td width=240 colspan=2 valign=top style='width:180.05pt;border:none;
  border-right:solid #648276 2.25pt;padding:0cm 7.1pt 0cm 7.1pt;height:118.75pt'>
  <h1><span lang=EN-GB>Key skills</span></h1>
    ${resumeData.skills
      .map(
        (skill) =>
          `<p class=TextLeft><span lang=EN-GB>${
            skill?.name == undefined ? skill : skill?.name || ""
          }</span></p>
                `
      )
      .join("")}
  
  </td>`
          : templateName == "Bold"
          ? `<div
        style="
          border-top: solid #262626 3pt;
          border-left: none;
          border-bottom: solid #7f7f7f 1pt;
          border-right: none;
          padding: 5pt 0cm 5pt 0cm;
        "
      >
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
          <div class="skills-container">
          ${resumeData.skills
            .map(
              (skill) =>
                `<div class="skills-column">${
                  skill?.name == undefined ? skill : skill?.name || ""
                }</div>`
            )
            .join("")}
          </div>
          <br />
      <hr />`
        : "";

      // ✅ Replace Placeholders in HTML Template
      let processedHtml = html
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
          templateName == "Basic"
            ? ``
            : templateName == "Modern"
            ? resumeData?.customSections
                ?.map(
                  (section) => `
                <tr style="height: 80.2pt">
                  <td
                    width="240"
                    colspan="2"
                    valign="top"
                    style="
                      width: 180.05pt;
                      border: none;
                      border-right: solid #648276 2.25pt;
                      padding: 0cm 7.1pt 0cm 7.1pt;
                      height: 80.2pt;
                    "
                  >
                    <p class="MsoNormal"><span lang="EN-GB">&nbsp;</span></p>
                  </td>
                  <td
                    width="479"
                    colspan="3"
                    valign="top"
                    style="
                      width: 359.45pt;
                      border: none;
                      border-bottom: solid #648276 1pt;
                      padding: 0cm 7.1pt 0cm 7.1pt;
                      height: 80.2pt;
                    "
                  >
                    <h2><span lang="EN-GB">${
                      section?.title || "Custom Section"
                    }</span></h2>
                    ${
                      section.items?.length
                        ? section.items
                            .map(
                              (item) => `
                                <p class="TextRight">
                                  <span lang="EN-US">
                                    <b>${item?.name || ""}</b> ${
                                item?.name && item?.location ? "|" : ""
                              } ${item?.location || ""}
                                  </span>
                                </p>
                                <p class="TextRight">
                                  <span lang="EN-US">
                                    ${item?.startDate || ""} ${
                                item?.startDate && item?.endDate ? "-" : ""
                              } ${item?.endDate || ""}
                                  </span>
                                </p>
                                <p class="MsoNormal">
                                  <span lang="EN-US">${
                                    item?.description || ""
                                  }</span>
                                </p>
                              `
                            )
                            .join("")
                        : "<p>No items available.</p>"
                    }
                    <p class="MsoNormal"><span lang="EN-GB">&nbsp;</span></p>
                  </td>
                </tr>
              `
                )
                .join("")
            : templateName == "Bold"
            ? resumeData?.customSections
                ?.map(
                  (section) => `
            <div 
              style="
                border-top: solid #262626 3pt;
                border-left: none;
                border-bottom: solid #7f7f7f 1pt;
                border-right: none;
                padding: 5pt 0cm 5pt 0cm;
              "
            >
              <h1><span lang="EN-GB">${
                section?.title || "Custom Section"
              }</span></h1>
            </div>
        
            ${
              section.items?.length
                ? section.items
                    .map(
                      (item) => `
                      <p class="MsoListBullet">
                        <span lang="EN-US" style="font-family: Wingdings; color: #e3ab47">●</span>
                        <span lang="EN-GB">
                          <strong>${item?.name || ""}</strong>${
                        item?.name && item?.location && "|"
                      } <strong>${item?.location || ""}</strong>${
                        item?.location &&
                        (item?.startDate || item?.endDate) &&
                        "|"
                      }
                          ${item?.startDate || ""} ${
                        item?.startDate && item?.endDate ? " - " : ""
                      } ${item?.endDate || ""}
                        </span>
                      </p>
                      <p class="MsoNormal">${
                        item?.description || "No details provided."
                      }</p>
                      `
                    )
                    .join("")
                : "<p>No items available.</p>"
            }
          `
                )
                .join("") || ""
            : resumeData?.customSections
                ?.map(
                  (section) => `
            <h2 class="section-title">${section?.title || ""}</h2>
            ${
              section.items?.length
                ? section.items
                    .map(
                      (item) => `
                    <div class="experience-item">
                      <h3><strong>${item?.name || ""} ${
                        item?.name && item?.location && "|"
                      } ${item?.location || ""}</strong></h3>
                      <p><strong>${item?.startDate || ""} ${
                        item?.startDate && item?.endDate && "-"
                      } ${item?.endDate || ""}</strong></p>
                      <p>${item?.description || ""}</p>
                    </div>
                  `
                    )
                    .join("")
                : "<p>No items available.</p>"
            }
            <br /><hr />`
                )
                .join("") || ""
        ); // Inject Skills
      // console.log(processedHtml, "Generated HTML Preview");

      return processedHtml;
    })
    .catch((error) => {
      console.error("Error loading template:", error);
      return "<p>Error generating resume preview.</p>";
    });
};

export default HtmlPreview;
