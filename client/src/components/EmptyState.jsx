import React from 'react';

const EmptyState = ({ 
  title = 'No data available', 
  description = 'There are no items to display at the moment.',
  icon = null 
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      {icon && (
        <div className="mb-4 text-6xl text-gray-300">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 max-w-sm">{description}</p>
    </div>
  );
};

export default EmptyState;
