import { useState } from "react";
import { Trash } from "lucide-react";

function ResumeList() {
  const [resumes, setResumes] = useState([
    { name: "Haja_J_Deen_Cv_Tech_Leadership_Apr_2024", isPrimary: false },
    { name: "Profile-K.Karmugilan_v2", isPrimary: false },
    { name: "Profile-Divviya-FullStack-Senior-Developer", isPrimary: false },
    { name: "Profile - Gokul", isPrimary: false },
    {
      name: "Divviya C ( Software Engineer ) without photo (1)",
      isPrimary: false,
    },
    { name: "ARAVINDAN_18yrs_ScrumMaster_Feb2024", isPrimary: true },
  ]);

  const makePrimary = (index) => {
    setResumes((prev) =>
      prev.map((resume, i) => ({ ...resume, isPrimary: i === index }))
    );
  };

  const deleteResume = (index) => {
    setResumes((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="w-full mx-auto px-4 py-4 shadow-lg rounded-xl bg-white">
      <h2 className="text-lg font-semibold mb-4 flex items-center">
        <span className="mr-2">📂</span> Base Resumes
      </h2>
      <div className="space-y-2">
        {resumes.map((resume, index) => (
          <div
            key={index}
            className="flex justify-between items-center p-3 bg-gray-100 rounded-lg shadow-sm"
          >
            <span className="text-gray-800">
              {resume.name}
              {resume.isPrimary && (
                <span className="ml-2 text-xs bg-purple-600 text-white px-2 py-1 rounded-full">
                  Primary
                </span>
              )}
            </span>
            <div className="flex items-center space-x-2">
              {!resume.isPrimary && (
                <button
                  onClick={() => makePrimary(index)}
                  className="text-purple-600 text-sm font-medium hover:underline"
                >
                  Make Primary
                </button>
              )}
              <button
                onClick={() => deleteResume(index)}
                className="text-red-500 hover:bg-red-100 p-2 rounded-full"
              >
                <Trash size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-end">
        <button className="bg-purple-600 text-white rounded-full px-4 py-2">
          + Add New Resume
        </button>
      </div>
    </div>
  );
}

export default ResumeList;
