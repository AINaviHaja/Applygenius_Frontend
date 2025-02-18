import { useState } from 'react';
import { BookmarkIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { BookmarkIcon as BookmarkIconSolid } from '@heroicons/react/24/solid';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/solid';

function Jobs() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedJobs, setExpandedJobs] = useState({});
  const [savedJobs, setSavedJobs] = useState({});
  const [filters, setFilters] = useState({ type: '', location: '' });

  const jobs = [
    { id: 1, title: 'Senior Frontend Developer', company: 'Tech Corp', location: 'San Francisco, CA', type: 'Full-time', salary: '$120k - $150k', posted: '2 days ago', description: 'Looking for an experienced Frontend Developer skilled in React, TypeScript, and TailwindCSS.', skills: ['React', 'TypeScript', 'TailwindCSS', 'Redux'] },
    { id: 2, title: 'Full Stack Engineer', company: 'StartUp Inc', location: 'Remote', type: 'Full-time', salary: '$100k - $130k', posted: '1 week ago', description: 'Seeking a Full Stack Engineer with experience in Node.js, Express, and MongoDB.', skills: ['Node.js', 'Express', 'MongoDB', 'GraphQL'] },
    { id: 3, title: 'React Developer', company: 'Web Solutions', location: 'New York, NY', type: 'Contract', salary: '$80k - $100k', posted: '3 days ago', description: 'React Developer needed for a 6-month contract. Experience with Next.js is a plus.', skills: ['React', 'Next.js', 'CSS-in-JS', 'Jest'] },
    { id: 4, title: 'Software Engineer', company: 'Global Tech', location: 'London, UK', type: 'Full-time', salary: '£60k - £80k', posted: '1 day ago', description: 'We need a Software Engineer proficient in Python, Django, and cloud services (AWS/GCP).', skills: ['Python', 'Django', 'AWS', 'GCP'] },
  ];

  const toggleExpand = (id) => {
    setExpandedJobs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSaveJob = (id) => {
    setSavedJobs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredJobs = jobs.filter(job =>
    (job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
     job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
     job.location.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (filters.type ? job.type === filters.type : true) &&
    (filters.location ? job.location.includes(filters.location) : true)
  );

  return (
    <div className="py-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Available Jobs</h1>
      
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <input
          type="text"
          placeholder="Search jobs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full sm:w-1/3 border rounded-lg p-2 shadow-sm"
        />
        <select className="w-full sm:w-1/4 border rounded-lg p-2" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
          <option value="">All Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Contract">Contract</option>
        </select>
        <input
          type="text"
          placeholder="Filter by location"
          className="w-full sm:w-1/4 border rounded-lg p-2"
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
        />
      </div>

      {/* Job List with Scroll */}
      <div className="space-y-4 h-[500px] overflow-y-auto">
        {filteredJobs.map((job) => (
          <div key={job.id} className="bg-white p-6 border rounded-lg shadow-sm hover:shadow-md relative">
            {/* Bookmark Button (Top Right) */}
            <button
              onClick={() => toggleSaveJob(job.id)}
              className="absolute top-4 right-4"
            >
              {savedJobs[job.id] ? (
                <BookmarkIconSolid className="h-6 w-6 text-indigo-600" />
              ) : (
                <BookmarkIcon className="h-6 w-6 text-gray-400 hover:text-indigo-600" />
              )}
            </button>

            {/* Job Info */}
            <h3 className="text-lg font-medium">{job.title}</h3>
            <p className="text-gray-500">{job.company} • {job.location} • {job.type}</p>
            <p className="text-green-600 font-medium">{job.salary}</p>
            
            {/* Skills */}
            <div className="flex flex-wrap mt-2 gap-2">
              {job.skills.map((skill, index) => (
                <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md">
                  {skill}
                </span>
              ))}
            </div>

            {/* Posted Date */}
            <p className="text-xs text-gray-500 mt-2">📅 Posted {job.posted}</p>

            {/* Job Description */}
            {expandedJobs[job.id] && (
              <p className="text-sm mt-2 text-gray-700">{job.description}</p>
            )}

            {/* Bottom Buttons */}
            <div className="flex justify-between items-center mt-4">
              {/* Show More Button (Left) */}
              <button
                className="text-indigo-600 hover:underline flex items-center"
                onClick={() => toggleExpand(job.id)}
              >
                {expandedJobs[job.id] ? 'Show Less' : 'Show More'}
                {expandedJobs[job.id] ? (
                  <ChevronUpIcon className="h-4 w-4 ml-1" />
                ) : (
                  <ChevronDownIcon className="h-4 w-4 ml-1" />
                )}
              </button>

              {/* Apply Button (Right) */}
              <button className="px-4 py-2 text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none">
                Apply Now
              </button>
            </div>
          </div>
        ))}
        {filteredJobs.length === 0 && <p className="text-gray-500 text-center">No jobs found.</p>}
      </div>
    </div>
  );
}

export default Jobs;
