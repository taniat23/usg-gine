import React from 'react';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  suffix?: string;
}

export const FormInput: React.FC<FormInputProps> = ({ label, suffix, className, ...props }) => {
  return (
    <div className={`mb-3 ${className}`}>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
        {label}
      </label>
      <div className="relative">
        <input
          {...props}
          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm shadow-sm placeholder-slate-400
          focus:outline-none focus:border-medical-500 focus:ring-1 focus:ring-medical-500
          disabled:bg-slate-100 disabled:text-slate-500 transition-colors"
        />
        {suffix && (
          <span className="absolute right-3 top-2 text-sm text-slate-400 font-medium">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
};

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: string[];
}

export const FormSelect: React.FC<FormSelectProps> = ({ label, options, ...props }) => {
  return (
    <div className="mb-3">
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
        {label}
      </label>
      <div className="relative">
        <select
          {...props}
          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm shadow-sm appearance-none
          focus:outline-none focus:border-medical-500 focus:ring-1 focus:ring-medical-500 transition-colors"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
          <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
          </svg>
        </div>
      </div>
    </div>
  );
};
