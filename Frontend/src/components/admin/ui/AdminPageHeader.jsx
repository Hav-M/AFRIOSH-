import React from 'react';

export function AdminPageHeader({ title, buttonText, onButtonClick }) {
  return (
    <div className="bg-gradient-to-r from-orange-400 to-amber-500 p-6 rounded-lg shadow-md mb-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        {buttonText && onButtonClick && (
          <button
            onClick={onButtonClick}
            className="px-4 py-2 bg-white text-orange-600 font-semibold rounded-md shadow-sm hover:bg-orange-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-75"
          >
            {buttonText}
          </button>
        )}
      </div>
    </div>
  );
}
