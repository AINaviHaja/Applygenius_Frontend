// import React from "react";

// const HtmlPreview = (resumeData) => {
//   return fetch("/templates/CVTemplate_Bold.html")
//     .then((response) => response.text()) // ✅ Fix: return response.text()
//     .then((html) => {
//       console.log(html, "call html preview in check html"); // ✅ Now it will log the correct HTML

//       // Generate Experience Data
//       const experienceHtml =
//         resumeData?.experience?.length > 0
//           ? resumeData.experience
//               .map(
//                 (exp) => `
//             <p class="SmallText">
//               <span lang="EN-GB">${exp?.from || ""} - ${exp?.to || ""}</span>
//             </p>
//             <p class="TextRight">
//               <span lang="EN-GB"><strong>${exp?.position || ""}</strong></span>
//               <span lang="EN-GB"> • </span>
//               <span lang="EN-GB"><strong>${
//                 exp?.companyName || ""
//               }</strong></span>
//             </p>
//             <p class="TextRight"><span lang="EN-GB">${
//               exp?.keyAchievements || ""
//             }</span></p>
//             <br>
//           `
//               )
//               .join("")
//           : "";

//       const educationHtml =
//         resumeData?.education?.length > 0
//           ? resumeData.education
//               .map(
//                 (edu) => `
//             <p class="TextLeft"><span lang="EN-GB">${
//               edu?.degree || ""
//             },</span></p>
//             <p class="TextLeft"><span lang="EN-GB">${
//               edu?.institution || ""
//             },</span></p>
//             <p class="TextLeft SmallText">
//               <span lang="EN-GB">${edu?.from || ""} - ${edu?.to || ""}</span>
//             </p>
//           `
//               )
//               .join("")
//           : "";

//       console.log(resumeData?.skills, "check resume data skills");

//       const skillsHtml =
//         resumeData?.skills?.length > 0
//           ? resumeData.skills
//               .map(
//                 (skill) => `
//             <p class="TextLeft"><span lang="EN-GB">${
//               skill?.name || ""
//             }</span></p>
//           `
//               )
//               .join("")
//           : "";

//       const projectsHtml =
//         resumeData?.projects?.length > 0
//           ? resumeData.projects
//               .map(
//                 (project) => `
//               <p class="TextRight">
//                 <strong lang="EN-GB">${project?.title || ""}</strong>
//               </p>
//               <p class="TextRight"><span lang="EN-GB">${
//                 project?.description || ""
//               }</span></p>
//               <p class="TextRight"><strong lang="EN-GB">Technologies used</strong></p>
//               <ul>
//                 ${
//                   project?.technologies?.length > 0
//                     ? project.technologies
//                         .map((x) => `<li lang="EN-GB">${x || ""}</li>`)
//                         .join("")
//                     : ""
//                 }
//               </ul>
//               <br>
//             `
//               )
//               .join("")
//           : "";

//       // Replace Placeholders in HTML
//       let processedHtml = html
//         .replace(/{{firstName}}/g, resumeData?.firstName || "")
//         .replace(/{{lastName}}/g, resumeData?.lastName || "")
//         .replace(/{{appliedJobTitle}}/g, resumeData?.appliedJobTitle || "")
//         .replace(/{{address}}/g, resumeData.location?.address || "")
//         .replace(/{{city}}/g, resumeData?.location?.city || "")
//         .replace(/{{country}}/g, resumeData?.location?.country || "")
//         .replace(/{{postcode}}/g, resumeData?.location?.postcode || "")
//         .replace(/{{phoneNumber}}/g, resumeData?.phoneNumber || "")
//         .replace(/{{email}}/g, resumeData?.email || "")
//         .replace(/{{summary}}/g, resumeData?.summary || "")
//         .replace(
//           /{#projects}([\s\S]*?){\/projects}/g,
//           projectsHtml
//             ? `<h2><span lang="EN-GB">Projects</span></h2>${projectsHtml}`
//             : ""
//         )
//         .replace(/{#skills}([\s\S]*?){\/skills}/g, skillsHtml || "")
//         .replace(/{#education}([\s\S]*?){\/education}/g, educationHtml || "")
//         .replace(
//           /{#experience}([\s\S]*?){\/experience}/g,
//           experienceHtml || ""
//         );

//       console.log(processedHtml, "check processed html");
//       return processedHtml;
//     })
//     .catch((error) => {
//       console.error("Error loading template:", error);
//       return "<p>Error generating resume preview.</p>";
//     });
// };

// export default HtmlPreview;

import React from "react";

const HtmlPreview = (resumeData, userProfileInfo) => {
  console.log(userProfileInfo, "check template profile info data");
  // console.log(resumeData, "check resume data preview");
  return fetch("/templates/htmltemplate.html")
    .then((response) => response.text()) // Fetch HTML Template
    .then((html) => {
      // console.log(html, "HTML Template Loaded");

      // ✅ EXPERIENCE SECTION
      const experienceHtml = resumeData?.experience?.length
        ? resumeData.experience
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
                ${exp.keyAchievements
                  .map((item) => `<li>${item}</li>`)
                  .join("")}
              </ul>`
               : "<p>No key achievements provided.</p>"
           }
        </ul>
      </div>
    `
            )
            .join("")
        : "<p>No experience added yet.</p>";

      // ✅ EDUCATION SECTION
      const educationHtml = resumeData?.education?.length
        ? resumeData.education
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
            .join("")
        : "<p>No education details available.</p>";

      // ✅ SKILLS SECTION
      const skillsHtml = resumeData?.skills?.length
        ? `<div class="skills-container">
            ${resumeData.skills
              .map(
                (skill) =>
                  `<div class="skills-column">${
                    skill?.name == undefined ? skill : skill?.name || ""
                  }</div>`
              )
              .join("")}
          </div>`
        : "<p>No skills listed.</p>";

      console.log(
        resumeData?.firstName || userProfileInfo?.profile?.firstName || "",
        "first name"
      );
      console.log(
        resumeData?.lastName || userProfileInfo?.profile?.lastName || "",
        "last name"
      );
      const checktype = (field) => {
        return typeof field === "string";
      };
      const islocationString = checktype(userProfileInfo?.profile?.location);
      // ✅ Replace Placeholders in HTML Template
      let processedHtml = html
        .replace(
          /{{firstName}}/g,
          resumeData?.firstName || userProfileInfo?.profile?.firstName || ""
        )
        .replace(
          /{{lastName}}/g,
          resumeData?.lastName || userProfileInfo?.profile?.lastName || ""
        )
        .replace(
          /{{jobTitle}}/g,
          (resumeData?.appliedJobTitle && `${resumeData?.appliedJobTitle}`) ||
            ""
        )
        .replace(
          /{{location}}/g,
          (resumeData?.location?.city ||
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
            : ""
        )
        .replace(
          /{{phoneNumber}}/g,
          ((resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber) &&
            `<span class="icon">📞</span> ${
              resumeData?.phoneNumber || userProfileInfo?.profile?.phoneNumber
            }`) ||
            ""
        )
        .replace(
          /{{email}}/g,
          (resumeData?.email &&
            `<span class="icon">✉️</span><a>${resumeData?.email}</a>`) ||
            ""
        )
        .replace(
          /{{linkedin}}/g,
          resumeData?.linkedinProfile ||
            (userProfileInfo?.profile?.linkedinProfile &&
              `<span class="icon">🔗</span>${
                resumeData?.linkedinProfile ||
                userProfileInfo?.profile?.linkedinProfile ||
                ""
              }</a>`) ||
            ""
        )
        .replace(/{{summary}}/g, resumeData?.summary || "")
        .replace(
          /{{experience}}/g,
          (resumeData?.experience?.length > 0 &&
            `<h2 class="section-title">EXPERIENCE</h2>${experienceHtml}<br />
      <hr />`) ||
            ""
        ) // Inject Experience
        .replace(
          /{{education}}/g,
          (resumeData?.education?.length > 0 &&
            `<h2 class="section-title">EDUCATION</h2>${educationHtml}<br />
      <hr />`) ||
            ""
        ) // Inject Education
        .replace(
          /{{skills}}/g,
          (resumeData?.skills?.length > 0 &&
            `<h2 class="section-title">SKILLS</h2>${skillsHtml}<br />
      <hr />`) ||
            ""
        )
        .replace(
          /{{customsections}}/g,
          resumeData?.customSections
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
