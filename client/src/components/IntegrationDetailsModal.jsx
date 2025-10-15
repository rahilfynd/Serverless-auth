import React from 'react';

const IntegrationDetailsModal = ({ integration }) => {
  if (!integration) return null;

  const getStatusColor = (status) => {
    switch (status) {
      case 'development': return 'bg-yellow-100 text-yellow-800';
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'submission_approved': return 'bg-green-100 text-green-800';
      case 'submission_disapproved': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeOfOperationColor = (type) => {
    switch (type) {
      case 'Action': return 'bg-orange-100 text-orange-800';
      case 'Trigger': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeOfActionColor = (type) => {
    switch (type) {
      case 'Write': return 'bg-blue-100 text-blue-800';
      case 'Instant': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      {/* Integration Header */}
      <div className="border-b pb-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xl font-semibold text-gray-900">{integration.name}</h4>
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(integration.status)}`}>
            {integration.status}
          </span>
        </div>
        <p className="text-gray-600">{integration.description}</p>
      </div>

      {/* Triggers */}
      <div>
        <h5 className="text-lg font-medium text-gray-900 mb-3">Triggers & Actions</h5>
        <div className="space-y-3">
          {integration.triggers?.map((trigger, index) => (
            <div key={index} className="border rounded-lg p-4 bg-gray-50">
              <div className="flex items-start justify-between mb-2">
                <h6 className="font-medium text-gray-900">{trigger.operation}</h6>
                <div className="flex gap-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeOfOperationColor(trigger.typeOfOperation)}`}>
                    {trigger.typeOfOperation}
                  </span>
                  {trigger.typeOfAction && (
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeOfActionColor(trigger.typeOfAction.data)}`}>
                      {trigger.typeOfAction.data}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-2">{trigger.description}</p>
              {trigger.typeOfAction && (
                <p className="text-xs text-gray-500 italic">
                  {trigger.typeOfAction.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default IntegrationDetailsModal;
