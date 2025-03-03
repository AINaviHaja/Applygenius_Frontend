import { useState } from 'react';
import Button from './Button';
import { 
  ArrowRightIcon, 
  ArrowDownTrayIcon, 
  PlusIcon, 
  TrashIcon,
  CheckIcon,
  XMarkIcon,
  PencilIcon,
  DocumentDuplicateIcon
} from '@heroicons/react/24/outline';

const ButtonDemo = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleLoadingDemo = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Button Component</h1>
        <p className="text-gray-500 mt-2">A reusable button component that aligns with Bolt AI's design system</p>
      </div>
      
      {/* Variants */}
      <section className="mb-10 p-6 bg-white rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">Variants</h2>
        <div className="flex flex-wrap gap-4">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="success">Success</Button>
        </div>
      </section>
      
      {/* Sizes */}
      <section className="mb-10 p-6 bg-white rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">Sizes</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button size="small" variant="primary">Small</Button>
          <Button size="medium" variant="primary">Medium</Button>
          <Button size="large" variant="primary">Large</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Button size="small" variant="outline">Small</Button>
          <Button size="medium" variant="outline">Medium</Button>
          <Button size="large" variant="outline">Large</Button>
        </div>
      </section>
      
      {/* States */}
      <section className="mb-10 p-6 bg-white rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">States</h2>
        <div className="flex flex-wrap gap-4">
          <Button disabled variant="primary">Disabled</Button>
          <Button loading variant="primary">Loading</Button>
          <Button loading={isLoading} onClick={handleLoadingDemo} variant="primary">
            {isLoading ? 'Loading...' : 'Click to Load'}
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-4">
          <Button disabled variant="outline">Disabled</Button>
          <Button loading variant="outline">Loading</Button>
        </div>
      </section>
      
      {/* With Icons */}
      <section className="mb-10 p-6 bg-white rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">With Icons</h2>
        <div className="flex flex-wrap gap-4">
          <Button leftIcon={<PlusIcon className="h-4 w-4" />} variant="primary">
            Add New
          </Button>
          <Button rightIcon={<ArrowRightIcon className="h-4 w-4" />} variant="primary">
            Next Step
          </Button>
          <Button 
            variant="outline" 
            leftIcon={<ArrowDownTrayIcon className="h-4 w-4" />}
          >
            Download
          </Button>
          <Button 
            variant="ghost" 
            leftIcon={<PencilIcon className="h-4 w-4" />}
          >
            Edit
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-4">
          <Button 
            variant="danger" 
            leftIcon={<TrashIcon className="h-4 w-4" />}
          >
            Delete
          </Button>
          <Button 
            variant="success" 
            leftIcon={<CheckIcon className="h-4 w-4" />}
          >
            Approve
          </Button>
          <Button 
            variant="secondary" 
            leftIcon={<XMarkIcon className="h-4 w-4" />}
          >
            Cancel
          </Button>
          <Button 
            variant="outline" 
            leftIcon={<DocumentDuplicateIcon className="h-4 w-4" />}
          >
            Duplicate
          </Button>
        </div>
      </section>
      
      {/* Full Width */}
      <section className="mb-10 p-6 bg-white rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">Full Width</h2>
        <div className="space-y-3">
          <Button fullWidth variant="primary">Full Width Primary</Button>
          <Button fullWidth variant="secondary">Full Width Secondary</Button>
          <Button fullWidth variant="outline">Full Width Outline</Button>
        </div>
      </section>
      
      {/* Common Use Cases */}
      <section className="p-6 bg-white rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">Common Use Cases</h2>
        
        <div className="mb-6 p-4 border border-gray-200 rounded-lg">
          <h3 className="font-medium mb-3 text-gray-700">Form Actions</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">Save Changes</Button>
            <Button variant="outline">Cancel</Button>
          </div>
        </div>
        
        <div className="mb-6 p-4 border border-gray-200 rounded-lg">
          <h3 className="font-medium mb-3 text-gray-700">Confirmation Dialog</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="danger" leftIcon={<TrashIcon className="h-4 w-4" />}>Delete</Button>
            <Button variant="outline">Cancel</Button>
          </div>
        </div>
        
        <div className="mb-6 p-4 border border-gray-200 rounded-lg">
          <h3 className="font-medium mb-3 text-gray-700">Call to Action</h3>
          <div className="flex flex-wrap gap-3">
            <Button 
              variant="primary" 
              size="large" 
              rightIcon={<ArrowRightIcon className="h-5 w-5" />}
            >
              Get Started
            </Button>
          </div>
        </div>
        
        <div className="p-4 border border-gray-200 rounded-lg">
          <h3 className="font-medium mb-3 text-gray-700">Multi-step Form</h3>
          <div className="flex justify-between">
            <Button variant="outline" leftIcon={<ArrowRightIcon className="h-4 w-4 rotate-180" />}>Previous</Button>
            <Button variant="primary" rightIcon={<ArrowRightIcon className="h-4 w-4" />}>Next</Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ButtonDemo;