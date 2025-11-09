
import React from 'react';
import { SCHOOL_APPLICATION_TEMPLATE } from '../constants';
import { FormData } from '../types';

interface ApplicationFormProps {
  formData: FormData;
  onFormChange: (field: keyof FormData, value: string) => void;
}

const ApplicationForm: React.FC<ApplicationFormProps> = ({ formData, onFormChange }) => {
  return (
    <div className="print-container w-full max-w-4xl mx-auto bg-white text-slate-800 rounded-lg shadow-2xl p-8 my-8">
      <div className="text-center border-b pb-4 mb-8 border-slate-200">
        <h2 className="text-3xl font-bold text-slate-900">School Application Form</h2>
        <p className="text-slate-500 mt-1">Please review and edit the information below.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        {SCHOOL_APPLICATION_TEMPLATE.map((field) => (
          <div key={field.id} className={['addressLine1', 'addressLine2'].includes(field.id) ? 'md:col-span-2' : ''}>
            <label htmlFor={field.id} className="block text-sm font-medium text-slate-700 mb-1">
              {field.label}
            </label>
            <input
              type="text"
              id={field.id}
              name={field.id}
              value={formData[field.id]}
              onChange={(e) => onFormChange(field.id, e.target.value)}
              placeholder={field.placeholder}
              className="block w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApplicationForm;
