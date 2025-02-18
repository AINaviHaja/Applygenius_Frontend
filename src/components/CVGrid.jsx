import { DocumentIcon } from '@heroicons/react/24/outline';

function CVGrid() {
  const cvs = [
    {
      id: 1,
      title: 'Software Developer CV',
      description: 'Professional CV highlighting full-stack development skills and experience with modern technologies.',
      lastModified: '2024-03-15',
    },
    {
      id: 2,
      title: 'Frontend Developer CV',
      description: 'Specialized CV focusing on UI/UX development and modern frontend frameworks.',
      lastModified: '2024-03-14',
    },
    {
      id: 3,
      title: 'Backend Developer CV',
      description: 'Technical CV showcasing backend development expertise and system architecture skills.',
      lastModified: '2024-03-13',
    },
    {
      id: 4,
      title: 'DevOps Engineer CV',
      description: 'Technical CV focusing on cloud infrastructure, CI/CD, and automation skills.',
      lastModified: '2024-03-12',
    },
  ];

  return (
    <div>
      <h2 className="text-lg font-medium text-gray-900 mb-4">My CVs</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {cvs.map((cv) => (
          <div
            key={cv.id}
            className="relative flex flex-col bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex-1 p-6">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <DocumentIcon className="h-6 w-6 text-indigo-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 truncate">
                  {cv.title}
                </h3>
              </div>
              <p className="mt-3 text-sm text-gray-500 line-clamp-2">
                {cv.description}
              </p>
              <div className="mt-4 text-xs text-gray-400">
                Last modified: {new Date(cv.lastModified).toLocaleDateString()}
              </div>
            </div>
            <div className="flex items-center justify-end space-x-3 px-6 py-4 bg-gray-50 rounded-b-lg border-t border-gray-100">
              <button className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-indigo-700 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                View
              </button>
              <button className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                Download
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CVGrid;