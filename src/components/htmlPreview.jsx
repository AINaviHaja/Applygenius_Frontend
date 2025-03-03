import React from "react";

const HtmlPreview = (resumeData) => {
  return fetch("/templates/CVTemplate_Bold.html")
    .then((response) => response.text()) // ✅ Fix: return response.text()
    .then((html) => {
      console.log(html, "call html preview in check html"); // ✅ Now it will log the correct HTML

      // Generate Experience Data
      const experienceHtml =
        resumeData?.experience?.length > 0
          ? resumeData.experience
              .map(
                (exp) => `
            <p class="SmallText">
              <span lang="EN-GB">${exp?.from || ""} - ${exp?.to || ""}</span>
            </p>
            <p class="TextRight">
              <span lang="EN-GB"><strong>${exp?.position || ""}</strong></span>
              <span lang="EN-GB"> • </span>
              <span lang="EN-GB"><strong>${
                exp?.companyName || ""
              }</strong></span>
            </p>
            <p class="TextRight"><span lang="EN-GB">${
              exp?.keyAchievements || ""
            }</span></p>
            <br>
          `
              )
              .join("")
          : "";

      const educationHtml =
        resumeData?.education?.length > 0
          ? resumeData.education
              .map(
                (edu) => `
            <p class="TextLeft"><span lang="EN-GB">${
              edu?.degree || ""
            },</span></p>
            <p class="TextLeft"><span lang="EN-GB">${
              edu?.institution || ""
            },</span></p>
            <p class="TextLeft SmallText">
              <span lang="EN-GB">${edu?.from || ""} - ${edu?.to || ""}</span>
            </p>
          `
              )
              .join("")
          : "";

      console.log(resumeData?.skills, "check resume data skills");

      const skillsHtml =
        resumeData?.skills?.length > 0
          ? resumeData.skills
              .map(
                (skill) => `
            <p class="TextLeft"><span lang="EN-GB">${
              skill?.name || ""
            }</span></p>
          `
              )
              .join("")
          : "";

      const projectsHtml =
        resumeData?.projects?.length > 0
          ? resumeData.projects
              .map(
                (project) => `
              <p class="TextRight">
                <strong lang="EN-GB">${project?.title || ""}</strong>
              </p>
              <p class="TextRight"><span lang="EN-GB">${
                project?.description || ""
              }</span></p>
              <p class="TextRight"><strong lang="EN-GB">Technologies used</strong></p>
              <ul>
                ${
                  project?.technologies?.length > 0
                    ? project.technologies
                        .map((x) => `<li lang="EN-GB">${x || ""}</li>`)
                        .join("")
                    : ""
                }
              </ul> 
              <br>
            `
              )
              .join("")
          : "";

      // Replace Placeholders in HTML
      let processedHtml = html
        .replace(/{{firstName}}/g, resumeData?.firstName || "")
        .replace(/{{lastName}}/g, resumeData?.lastName || "")
        .replace(/{{appliedJobTitle}}/g, resumeData?.appliedJobTitle || "")
        .replace(/{{address}}/g, resumeData.location?.address || "")
        .replace(/{{city}}/g, resumeData?.location?.city || "")
        .replace(/{{country}}/g, resumeData?.location?.country || "")
        .replace(/{{postcode}}/g, resumeData?.location?.postcode || "")
        .replace(/{{phoneNumber}}/g, resumeData?.phoneNumber || "")
        .replace(/{{email}}/g, resumeData?.email || "")
        .replace(/{{summary}}/g, resumeData?.summary || "")
        .replace(
          /{#projects}([\s\S]*?){\/projects}/g,
          projectsHtml
            ? `<h2><span lang="EN-GB">Projects</span></h2>${projectsHtml}`
            : ""
        )
        .replace(/{#skills}([\s\S]*?){\/skills}/g, skillsHtml || "")
        .replace(/{#education}([\s\S]*?){\/education}/g, educationHtml || "")
        .replace(
          /{#experience}([\s\S]*?){\/experience}/g,
          experienceHtml || ""
        );

      console.log(processedHtml, "check processed html");
      return processedHtml;
    })
    .catch((error) => {
      console.error("Error loading template:", error);
      return "<p>Error generating resume preview.</p>";
    });
};

export default HtmlPreview;
