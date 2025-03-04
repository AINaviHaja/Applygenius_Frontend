import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightIcon, ChevronDownIcon } from 'lucide-react';

function JobProfileScreen() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: 'Gokul Kannan', // Pre-filled from resume/LinkedIn
    linkedinUrl: 'https://linkedin.com/in/gokulkannan', // Pre-filled from resume/LinkedIn
    jobTitle: '',
    location: '',
    experienceLevel: '',
    minSalary: '',
    currency: 'USD',
    jobType: 'full-time'
  });
  
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showExperienceDropdown, setShowExperienceDropdown] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [locationSearch, setLocationSearch] = useState('');
  
  // Sample location data
  const locations = [
    'New York, USA',
    'San Francisco, USA',
    'London, UK',
    'Berlin, Germany',
    'Toronto, Canada',
    'Sydney, Australia',
    'Singapore',
    'Tokyo, Japan',
    'Remote'
  ];
  
  // Sample experience levels
  const experienceLevels = [
    'Entry Level',
    'Junior (1-3 years)',
    'Mid-Level (3-5 years)',
    'Senior (5-8 years)',
    'Lead (8+ years)',
    'Executive'
  ];
  
  // Sample currencies
  const currencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'SGD', 'INR'];
  
  // Filter locations based on search
  const filteredLocations = locations.filter(location => 
    location.toLowerCase().includes(locationSearch.toLowerCase())
  );
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleJobTypeChange = (type) => {
    setFormData(prev => ({ ...prev, jobType: type }));
  };
  
  const handleLocationSelect = (location) => {
    setFormData(prev => ({ ...prev, location }));
    setShowLocationDropdown(false);
  };
  
  const handleExperienceSelect = (experienceLevel) => {
    setFormData(prev => ({ ...prev, experienceLevel }));
    setShowExperienceDropdown(false);
  };
  
  const handleCurrencySelect = (currency) => {
    setFormData(prev => ({ ...prev, currency }));
    setShowCurrencyDropdown(false);
  };
  
  const handleSubmit = () => {
    console.log('Form submitted:', formData);
    navigate('/application-kit'); // Navigate to next step
  };
  
  // Check if form is valid
  const isFormValid = 
    formData.fullName.trim() !== '' &&
    formData.jobTitle.trim() !== '' &&
    formData.location.trim() !== '' &&
    formData.experienceLevel.trim() !== '';
  
  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.location-dropdown') && !event.target.closest('.location-input')) {
        setShowLocationDropdown(false);
      }
      if (!event.target.closest('.experience-dropdown') && !event.target.closest('.experience-input')) {
        setShowExperienceDropdown(false);
      }
      if (!event.target.closest('.currency-dropdown') && !event.target.closest('.currency-input')) {
        setShowCurrencyDropdown(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  return (
    <div className="fixed inset-0 flex items-center justify-center">
      {/* Blurred Applications page background */}
      <div className="absolute inset-0 bg-gray-100 overflow-hidden">
        <div className="py-10 bg-gray-100 min-h-screen blur-sm opacity-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
              <div className="text-center sm:text-left">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  Job Hub
                </h1>
                <p className="text-gray-500 text-sm">
                  Track and manage all your job applications effortlessly.
                </p>
              </div>
              <button className="flex items-center bg-indigo-600 text-white px-4 sm:px-5 py-2 sm:py-3 rounded-lg font-medium text-sm hover:bg-indigo-700 shadow-md w-full sm:w-auto">
                New Application Kit
              </button>
            </div>
            <div className="bg-white shadow-lg rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-indigo-50 text-gray-700 text-sm">
                    <tr>
                      <th className="px-6 py-4 text-left font-semibold">Status</th>
                      <th className="px-6 py-4 text-left font-semibold">Job</th>
                      <th className="px-6 py-4 text-left font-semibold">Resume</th>
                      <th className="px-6 py-4 text-left font-semibold">Cover Letter</th>
                      <th className="px-6 py-4 text-left font-semibold">Application Kit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {[1, 2, 3].map((item) => (
                      <tr key={item} className="hover:bg-gray-50 transition-all">
                        <td className="px-6 py-4 text-indigo-600 font-medium">Interested</td>
                        <td className="px-6 py-4 text-gray-900 font-semibold">Software Engineer</td>
                        <td className="px-6 py-4 text-gray-700">
                          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200">
                            Open
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200">
                            Open
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <button className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-md">
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal content */}
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8 z-10">
        <h1 className="text-2xl font-bold text-gray-900 text-center">
          Complete your job profile
        </h1>
        <p className="text-gray-600 text-center mt-2 mb-8">
          Tell us about the job you're looking for
        </p>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-semibold">
              ✓
            </div>
            <div className="text-sm font-medium text-gray-900 mt-2">Import data</div>
          </div>
          <div className="w-24 h-[1px] bg-gray-300 mx-2"></div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
              2
            </div>
            <div className="text-sm font-medium text-gray-900 mt-2">Job Profile</div>
          </div>
          <div className="w-24 h-[1px] bg-gray-300 mx-2"></div>
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-semibold">
              3
            </div>
            <div className="text-sm font-medium text-gray-500 mt-2">Application Kit</div>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-6">
          {/* Full Name */}
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Your full name"
            />
          </div>

          {/* LinkedIn URL */}
          <div>
            <label htmlFor="linkedinUrl" className="block text-sm font-medium text-gray-700 mb-1">
              LinkedIn URL
            </label>
            <input
              type="text"
              id="linkedinUrl"
              name="linkedinUrl"
              value={formData.linkedinUrl}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="https://linkedin.com/in/yourprofile"
            />
          </div>

          {/* Job Title */}
          <div>
            <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-700 mb-1">
              Job Title You're Looking For
            </label>
            <input
              type="text"
              id="jobTitle"
              name="jobTitle"
              value={formData.jobTitle}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. Software Engineer, Product Manager"
            />
          </div>

          {/* Location/City */}
          <div className="relative">
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
              Location/City
            </label>
            <div 
              className="location-input w-full p-3 border border-gray-300 rounded-lg flex justify-between items-center cursor-pointer"
              onClick={() => setShowLocationDropdown(true)}
            >
              <span className={formData.location ? 'text-gray-900' : 'text-gray-400'}>
                {formData.location || 'Select or search for a location'}
              </span>
              <ChevronDownIcon className="h-5 w-5 text-gray-400" />
            </div>
            
            {showLocationDropdown && (
              <div className="location-dropdown absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                <div className="p-2 sticky top-0 bg-white border-b">
                  <input
                    type="text"
                    value={locationSearch}
                    onChange={(e) => setLocationSearch(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                    placeholder="Search locations..."
                    autoFocus
                  />
                </div>
                <div>
                  {filteredLocations.map((location) => (
                    <div
                      key={location}
                      className="p-3 hover:bg-gray-100 cursor-pointer"
                      onClick={() => handleLocationSelect(location)}
                    >
                      {location}
                    </div>
                  ))}
                  {filteredLocations.length === 0 && (
                    <div className="p-3 text-gray-500">No locations found</div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Experience Level */}
          <div className="relative">
            <label htmlFor="experienceLevel" className="block text-sm font-medium text-gray-700 mb-1">
              Experience Level
            </label>
            <div 
              className="experience-input w-full p-3 border border-gray-300 rounded-lg flex justify-between items-center cursor-pointer"
              onClick={() => setShowExperienceDropdown(true)}
            >
              <span className={formData.experienceLevel ? 'text-gray-900' : 'text-gray-400'}>
                {formData.experienceLevel || 'Select your experience level'}
              </span>
              <ChevronDownIcon className="h-5 w-5 text-gray-400" />
            </div>
            
            {showExperienceDropdown && (
              <div className="experience-dropdown absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                {experienceLevels.map((level) => (
                  <div
                    key={level}
                    className="p-3 hover:bg-gray-100 cursor-pointer"
                    onClick={() => handleExperienceSelect(level)}
                  >
                    {level}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Minimum Salary */}
          <div>
            <label htmlFor="minSalary" className="block text-sm font-medium text-gray-700 mb-1">
              Minimum Salary (Optional)
            </label>
            <div className="flex">
              <div className="relative currency-input">
                <div 
                  className="p-3 border border-gray-300 rounded-l-lg flex items-center justify-between cursor-pointer w-24"
                  onClick={() => setShowCurrencyDropdown(true)}
                >
                  <span>{formData.currency}</span>
                  <ChevronDownIcon className="h-5 w-5 text-gray-400" />
                </div>
                
                {showCurrencyDropdown && (
                  <div className="currency-dropdown absolute z-10 mt-1 w-24 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {currencies.map((currency) => (
                      <div
                        key={currency}
                        className="p-3 hover:bg-gray-100 cursor-pointer"
                        onClick={() => handleCurrencySelect(currency)}
                      >
                        {currency}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <input
                type="text"
                id="minSalary"
                name="minSalary"
                value={formData.minSalary}
                onChange={handleInputChange}
                className="flex-1 p-3 border border-gray-300 rounded-r-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. 75,000"
              />
            </div>
          </div>

          {/* Job Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Job Type
            </label>
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => handleJobTypeChange('full-time')}
                className={`px-6 py-3 rounded-lg border ${
                  formData.jobType === 'full-time'
                    ? 'bg-blue-50 border-blue-500 text-blue-700'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Full-time
              </button>
              <button
                type="button"
                onClick={() => handleJobTypeChange('part-time')}
                className={`px-6 py-3 rounded-lg border ${
                  formData.jobType === 'part-time'
                    ? 'bg-blue-50 border-blue-500 text-blue-700'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Part-time
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end mt-8">
          <button
            onClick={handleSubmit}
            disabled={!isFormValid}
            className={`
              px-6 py-2 rounded-lg font-medium flex items-center
              ${isFormValid 
                ? 'bg-blue-500 text-white hover:bg-blue-600' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'}
            `}
          >
            Confirm & Continue
            <ArrowRightIcon className="ml-2 h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default JobProfileScreen;