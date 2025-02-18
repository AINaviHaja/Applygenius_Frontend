import { useState, useRef } from 'react';
import { DocumentArrowUpIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import axios from 'axios';
import html2pdf from 'html2pdf.js';

const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  }
});

function AddCV() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const analysisRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    handleFileValidation(droppedFile);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    handleFileValidation(selectedFile);
  };

  const handleFileValidation = (selectedFile) => {
    if (selectedFile) {
      const fileType = selectedFile.type;
      const validTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];

      if (validTypes.includes(fileType)) {
        setFile(selectedFile);
        setError(null);
      } else {
        setError('Please upload only PDF or DOCX files');
      }
    }
  };

  const handleDownload = async () => {
    if (!analysis || !analysisRef.current) return;

    const element = analysisRef.current;
    
    const tempContainer = document.createElement('div');
    tempContainer.innerHTML = element.innerHTML;
    tempContainer.style.width = '7.5in';
    tempContainer.style.padding = '0.5in';
    tempContainer.style.boxSizing = 'border-box';
    tempContainer.style.wordWrap = 'break-word';
    tempContainer.style.overflowWrap = 'break-word';
    document.body.appendChild(tempContainer);

    const opt = {
      margin: [0.5, 0.7, 0.5, 0.7],
      filename: 'cv-analysis.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2,
        scrollY: -window.scrollY,
        windowWidth: tempContainer.offsetWidth,
        windowHeight: tempContainer.offsetHeight,
        letterRendering: true,
      },
      jsPDF: { 
        unit: 'in', 
        format: 'letter', 
        orientation: 'portrait',
        hotfixes: ['px_scaling'],
        compress: true,
      }
    };

    try {
      setIsLoading(true);
      await html2pdf().from(tempContainer).set(opt).save();
    } catch (err) {
      setError('Error generating PDF. Please try again.');
      console.error('PDF generation error:', err);
    } finally {
      document.body.removeChild(tempContainer);
      setIsLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please upload a resume file');
      return;
    }

    if (!jobDescription.trim()) {
      setError('Please enter a job description');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("jobDescription", jobDescription);
      formData.append("cv", file);

      const response = await api.post("analyze-cv", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setAnalysis(response.data.analysis);
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred while analyzing the CV');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="py-6">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Generate Tailored CV</h1>
        </div>

        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="p-6">
            <label htmlFor="jobDescription" className="block text-sm font-medium text-gray-700 mb-2">
                Upload CV
              </label>
            <div 
              className={`border-2 border-dashed rounded-lg p-6 cursor-pointer text-center
                ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-500'}
                ${file ? 'bg-green-50 border-green-500' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,.docx"
                className="hidden"
              />
              <DocumentArrowUpIcon className={`mx-auto h-12 w-12 ${file ? 'text-green-500' : 'text-gray-400'}`} />
              {file ? (
                <p className="mt-2 text-sm text-green-600">
                  {file.name}
                </p>
              ) : (
                <p className="mt-2 text-sm text-gray-500">
                  Drag & drop your resume here or click to upload
                  <br />
                  <span className="text-xs">(PDF or DOCX files only)</span>
                </p>
              )}
            </div>

            <div className="mt-6">
              <label htmlFor="jobDescription" className="block text-sm font-medium text-gray-700">
                Job Description
              </label>
              <textarea
                id="jobDescription"
                rows={6}
                className="mt-1 p-2 block w-full rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                placeholder="Paste the job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>

            {error && (
              <p className="mt-4 text-sm text-red-600">
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                className={`inline-flex justify-center rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm
                  ${isLoading 
                    ? 'bg-indigo-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600'
                  }`}
                onClick={handleAnalyze}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                  </>
                ) : (
                  'Analyze CV'
                )}
              </button>
            </div>
          </div>
        </div>

        {analysis && (
          <div className="mt-8 bg-white shadow rounded-lg overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Analysis Results</h2>
                <button
                  onClick={handleDownload}
                  disabled={isLoading}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <ArrowDownTrayIcon className="h-4 w-4 mr-1.5" />
                  Download Tailored CV
                </button>
              </div>
              <div 
                ref={analysisRef}
                className="prose prose-sm max-w-none bg-gray-50 rounded-lg p-6 custom-scrollbar"
              >
                <div
                  className="[&>h1]:text-xl [&>h1]:font-bold [&>h1]:mb-4 
                           [&>h2]:text-lg [&>h2]:font-semibold [&>h2]:mb-3 
                           [&>h3]:text-base [&>h3]:font-medium [&>h3]:mb-2
                           [&>p]:mb-4 [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-4
                           [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-4
                           [&>li]:mb-2"
                  dangerouslySetInnerHTML={{ __html: analysis }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AddCV;