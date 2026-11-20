import React, { useState } from 'react';

interface PromptModuleProps {
  children: React.ReactNode;
}

const PromptModule: React.FC<PromptModuleProps> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bg-gray-900/50 border-t border-gray-700">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-2 bg-gray-800 hover:bg-gray-700 flex justify-between items-center cursor-pointer focus:outline-none"
        aria-expanded={isOpen}
        aria-controls="prompt-module-content"
      >
        <h2 className="text-sm font-semibold text-gray-200">AI Generative Prompt Module</h2>
        <svg
          className={`w-5 h-5 text-gray-400 transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </button>
      <div
        id="prompt-module-content"
        className={`transition-all duration-500 ease-in-out overflow-hidden ${
          isOpen ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
        }`}
        style={{
          // A trick to animate max-height. `1000px` should be more than enough.
          maxHeight: isOpen ? '1000px' : '0'
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default PromptModule;
