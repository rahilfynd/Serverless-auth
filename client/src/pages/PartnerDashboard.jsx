import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useAuthStore from '../stores/authStore';
import apiService from '../services/apiService';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import IntegrationDetailsModal from '../components/IntegrationDetailsModal';
import ExtensionModal from '../components/ExtensionModal';
import BolticLogo from '../assets/Boltic_Dark.svg';

const PartnerDashboard = () => {
  const { logout, email } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('assigned');
  const [loading, setLoading] = useState(false);

  // Profile dropdown
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setShowProfileMenu(false);
      }
    }
    if (showProfileMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showProfileMenu]);

  // Data states
  const [availableIntegrations, setAvailableIntegrations] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [assignedIntegrations, setAssignedIntegrations] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  // UI states
  const [selectedPriority, setSelectedPriority] = useState('none');
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [showIntegrationModal, setShowIntegrationModal] = useState(false);
  const [showExtensionModal, setShowExtensionModal] = useState(false);
  const [extensionIntegration, setExtensionIntegration] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Check if user can select new integration
  const canSelectIntegration = assignedIntegrations.every(
    integration => integration.status === 'submission_approved' || integration.status === 'submission_disapproved'
  );

  useEffect(() => {
    loadData();
  }, [selectedPriority]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadAvailableIntegrations(),
        loadApprovals(),
        loadAssignedIntegrations(),
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableIntegrations = async () => {
    try {
      const data = await apiService.getIntegrationsByPriority(selectedPriority);
      setAvailableIntegrations(data.integrations || []);
    } catch (error) {
      console.error('Error loading available integrations:', error);
    }
  };

  const loadApprovals = async () => {
    try {
      const data = await apiService.getApprovals();
      setApprovals(data.approvals || []);
      console.log('Approvals data:', data.approvals);
    } catch (error) {
      console.error('Error loading approvals:', error);
    }
  };

  const loadAssignedIntegrations = async () => {
    try {
      const data = await apiService.getAssignedIntegrations();
      const integrations = data.integrations || [];
      setAssignedIntegrations(integrations);

      // Separate submissions
      const submissionIntegrations = integrations.filter(
        integration => integration.status === 'submission_approved' || integration.status === 'submission_disapproved'
      );
      setSubmissions(submissionIntegrations);
    } catch (error) {
      console.error('Error loading assigned integrations:', error);
    }
  };

  const handleSelectIntegration = async (integrationId) => {
    if (!canSelectIntegration) {
      toast.error('You cannot select a new integration until all current ones are approved or disapproved');
      return;
    }

    setLoading(true);
    try {
      const result = await apiService.selectIntegration(integrationId);
      if (result.success) {
        toast.success('Integration selected successfully');
        loadData();
      } else {
        toast.error(result.message || 'Failed to select integration');
      }
    } catch (error) {
      console.error('Error selecting integration:', error);
      toast.error('Failed to select integration');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitIntegration = async (integrationId) => {
    setLoading(true);
    try {
      const result = await apiService.submitIntegration(integrationId);
      if (result.success) {
        toast.success('Integration submitted successfully');
        loadData();
      } else {
        toast.error(result.message || 'Failed to submit integration');
      }
    } catch (error) {
      console.error('Error submitting integration:', error);
      toast.error('Failed to submit integration');
    } finally {
      setLoading(false);
    }
  };

  const handleExtensionRequest = async (reason) => {
    if (!extensionIntegration) return;

    setLoading(true);
    try {
      const result = await apiService.extendIntegration(extensionIntegration.id, reason);
      if (result.success) {
        toast.success('Extension request submitted successfully');
        loadData();
      } else {
        toast.error(result.message || 'Failed to submit extension request');
      }
    } catch (error) {
      console.error('Error submitting extension request:', error);
      toast.error('Failed to submit extension request');
    } finally {
      setLoading(false);
    }
  };

  const handleReleaseIntegration = async (integrationId) => {
    setLoading(true);
    try {
      const result = await apiService.releaseIntegration(integrationId);
      if (result.success) {
        toast.success('Integration released successfully');
        loadData();
      } else {
        toast.error(result.message || 'Failed to release integration');
      }
    } catch (error) {
      console.error('Error releasing integration:', error);
      toast.error('Failed to release integration');
    } finally {
      setLoading(false);
    }
  };

  const handleResubmitIntegration = async (integrationId) => {
    setLoading(true);
    try {
      const result = await apiService.resubmitIntegration(integrationId);
      if (result.success) {
        toast.success('Integration resubmitted successfully');
        loadData();
      } else {
        toast.error(result.message || 'Failed to resubmit integration');
      }
    } catch (error) {
      console.error('Error resubmitting integration:', error);
      toast.error('Failed to resubmit integration');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'development': return 'bg-yellow-100 text-yellow-800';
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'submission_approved': return 'bg-green-100 text-green-800';
      case 'submission_disapproved': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getApprovalStatusColor = (status) => {
    switch (status) {
      case 'true': return 'bg-green-100 text-green-800';
      case 'false': return 'bg-red-100 text-red-800';
      case 'no_status': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getApprovalStatusText = (status) => {
    switch (status) {
      case 'true': return 'Approved';
      case 'false': return 'Disapproved';
      case 'no_status': return 'Pending';
      default: return status;
    }
  };

  const renderAvailableIntegrations = () => {
    if (loading) return <Loader text="Loading available integrations..." />;

    const query = searchQuery.trim().toLowerCase();
    const list = query
      ? availableIntegrations.filter((i) =>
        (i.name || '').toLowerCase().includes(query) ||
        (i.description || '').toLowerCase().includes(query)
      )
      : availableIntegrations;

    if (list.length === 0) {
      return <EmptyState title="No integrations available" description="No integrations match the current filters or search." />;
    }

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Available Integrations</h3>
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="none">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>

        <div className="grid gap-4">
          {list.map((integration) => {
            const triggers = integration.triggers || [];
            const hasPrices = triggers.some((t) => t.price !== undefined && t.price !== null && t.price !== '');
            const totalPrice = triggers.reduce((sum, t) => {
              const p = t.price !== undefined && t.price !== null && t.price !== '' ? Number(t.price) : 0;
              return sum + (isNaN(p) ? 0 : p);
            }, 0);

            return (
              <div key={integration.id} className="card-boltic p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-lg font-medium text-gray-900">{integration.name}</h4>
                      {integration.priority && (
                        <span className={
                          `px-2 py-0.5 text-xs rounded-full font-semibold bg-gray-100 text-gray-800 ` +
                          (integration.priority === 'high' ? 'bg-red-100 text-red-700' : integration.priority === 'medium' ? 'bg-orange-100 text-orange-700' : integration.priority === 'low' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700')
                        }>
                          {integration.priority.charAt(0).toUpperCase() + integration.priority.slice(1)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{integration.description}</p>
                    {hasPrices && (
                      <div className="mt-2 flex justify-end text-sm font-semibold text-gray-900">Total: ₹{totalPrice.toFixed(2)}</div>
                    )}
                  </div>
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => {
                        setSelectedIntegration(integration);
                        setShowIntegrationModal(true);
                      }}
                      className="btn-boltic-secondary text-sm px-3 py-1"
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleSelectIntegration(integration.id)}
                      disabled={!canSelectIntegration}
                      className="btn-boltic-primary text-sm px-3 py-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Select
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderApprovals = () => {
    if (loading) return <Loader text="Loading approvals..." />;

    const query = searchQuery.trim().toLowerCase();
    const list = query
      ? approvals.filter((a) =>
        (a.name || '').toLowerCase().includes(query) ||
        (a.type || '').toLowerCase().includes(query) ||
        (getApprovalStatusText(a.status) || '').toLowerCase().includes(query)
      )
      : approvals;

    if (list.length === 0) {
      return <EmptyState title="No approvals" description="No approvals match your search." />;
    }

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Your Approval Requests</h3>
        <div className="grid gap-4">
          {list.map((approval) => {
            const triggers = approval.triggers || [];
            const hasPrices = triggers.some((t) => t.price !== undefined && t.price !== null && t.price !== '');
            const totalPrice = triggers.reduce((sum, t) => {
              const p = t.price !== undefined && t.price !== null && t.price !== '' ? Number(t.price) : 0;
              return sum + (isNaN(p) ? 0 : p);
            }, 0);

            return (
              <div key={approval.id} className="card-boltic p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-gray-900">{approval.name}</h4>
                    <p className="text-sm text-gray-600">Type: {approval.type}</p>
                    {hasPrices && (
                      <div className="mt-2">
                        <div className="mt-2 flex justify-end text-sm font-semibold text-gray-900">Total: ₹{totalPrice.toFixed(2)}</div>
                      </div>
                    )}
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getApprovalStatusColor(approval.status)}`}>
                    {getApprovalStatusText(approval.status)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderAssignedIntegrations = () => {
    const activeIntegrations = assignedIntegrations.filter(
      integration => integration.status !== 'submission_approved' && integration.status !== 'submission_disapproved'
    );

    if (loading) return <Loader text="Loading assigned integrations..." />;

    const query = searchQuery.trim().toLowerCase();
    const list = query
      ? activeIntegrations.filter((i) =>
        (i.name || '').toLowerCase().includes(query) ||
        (i.description || '').toLowerCase().includes(query) ||
        (i.status || '').toLowerCase().includes(query)
      )
      : activeIntegrations;

    if (list.length === 0) {
      return <EmptyState title="No active integrations" description="No assigned integrations match your search." />;
    }

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Active Integrations</h3>
        <div className="grid gap-4">
          {list.map((integration) => {
            const triggers = integration.triggers || [];
            const hasPrices = triggers.some((t) => t.price !== undefined && t.price !== null && t.price !== '');
            const totalPrice = triggers.reduce((sum, t) => {
              const p = t.price !== undefined && t.price !== null && t.price !== '' ? Number(t.price) : 0;
              return sum + (isNaN(p) ? 0 : p);
            }, 0);

            return (
              <div key={integration.id} className="card-boltic p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="text-lg font-medium text-gray-900">{integration.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">{integration.description}</p>
                    {hasPrices && (
                      <div className="mt-3">
                        <div className="mt-2 flex justify-end text-sm font-semibold text-gray-900">Total: ₹{totalPrice.toFixed(2)}</div>

                      </div>
                    )}
                    <span className={`inline-block mt-2 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(integration.status)}`}>
                      {integration.status}
                    </span>
                  </div>
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => {
                        setSelectedIntegration(integration);
                        setShowIntegrationModal(true);
                      }}
                      className="btn-boltic-secondary text-sm px-3 py-1"
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleSubmitIntegration(integration.id)}
                      disabled={!(integration.status === 'development' || integration.status === 'extension')}
                      className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Submit
                    </button>
                    {(integration.status === 'development' || integration.status === 'submission_disapproved') && (
                      <button
                        onClick={() => handleReleaseIntegration(integration.id)}
                        className="px-3 py-1 text-sm bg-gray-700 text-white rounded hover:bg-gray-800"
                      >
                        Release
                      </button>
                    )}
                    {integration.status !== 'extension' && (
                      <button
                        onClick={() => {
                          setExtensionIntegration(integration);
                          setShowExtensionModal(true);
                        }}
                        disabled={integration.status === 'submitted'}
                        className="btn-boltic-primary text-sm px-3 py-1 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Extend
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderSubmissions = () => {
    if (loading) return <Loader text="Loading submissions..." />;

    const query = searchQuery.trim().toLowerCase();
    const list = query
      ? submissions.filter((i) =>
        (i.name || '').toLowerCase().includes(query) ||
        (i.description || '').toLowerCase().includes(query) ||
        (i.status || '').toLowerCase().includes(query)
      )
      : submissions;

    if (list.length === 0) {
      return <EmptyState title="No submissions" description="No submissions match your search." />;
    }

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Submission History</h3>
        <div className="grid gap-4">
          {list.map((integration) => {
            const triggers = integration.triggers || [];
            const hasPrices = triggers.some((t) => t.price !== undefined && t.price !== null && t.price !== '');
            const totalPrice = triggers.reduce((sum, t) => {
              const p = t.price !== undefined && t.price !== null && t.price !== '' ? Number(t.price) : 0;
              return sum + (isNaN(p) ? 0 : p);
            }, 0);

            return (
              <div key={integration.id} className="card-boltic p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium text-gray-900">{integration.name}</h4>
                    <p className="text-sm text-gray-600">{integration.description}</p>
                    {hasPrices && (
                      <div className="mt-2">
                        <div className="mt-2 flex justify-end text-sm font-semibold text-gray-900">Total: ₹{totalPrice.toFixed(2)}</div>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(integration.status)}`}>
                      {integration.status === 'submission_approved' ? 'Approved' : 'Disapproved'}
                    </span>
                    {integration.status === 'submission_disapproved' && (
                      <>
                        <button
                          onClick={() => handleReleaseIntegration(integration.id)}
                          className="px-3 py-1 text-sm bg-gray-700 text-white rounded hover:bg-gray-800"
                        >
                          Release
                        </button>
                        <button
                          onClick={() => handleResubmitIntegration(integration.id)}
                          className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                          Resubmit
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="header-boltic">
        <div className="mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-2">
            <div className="flex items-center space-x-4">
              <div className="inline-flex items-center justify-center mb-1">
                <img src={BolticLogo} alt="Boltic Logo" className="w-26 h-14" />
              </div>
            </div>
            {/* Profile Dropdown */}
            <div className="relative" ref={profileMenuRef}>
              <button
                onClick={() => setShowProfileMenu((p) => !p)}
                className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-100 border border-gray-300 focus:outline-none min-w-[44px] min-h-[44px]"
                aria-haspopup="true"
                aria-expanded={showProfileMenu}
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white border border-orange-400">
                  {/* Avatar SVG (simple user icon) */}
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#384ad3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                    <circle cx="12" cy="8.5" r="4" />
                    <path d="M3.5 20a8.38 8.38 0 0 1 17 0" />
                  </svg>
                </span>
                <span className="text-left flex flex-col items-start max-w-[140px]">
                  <span className="text-xs font-medium text-gray-900 truncate">Partner Dashboard</span>
                  <span className="text-xs text-gray-600 truncate">{email}</span>
                </span>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="ml-1"><path d="M6 8l4 4 4-4" stroke="#666" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
              {/* Dropdown menu */}
              {showProfileMenu && (
                <div className="absolute right-0 z-10 mt-2 w-52 bg-white shadow-lg rounded-lg py-2 border border-gray-100 animate-fade-in">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                      navigate('/login');
                    }}
                    className="w-full text-left px-5 py-2 text-gray-700 hover:bg-red-50 hover:text-red-600 transition rounded"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'assigned', name: 'Assigned Integrations' },
              { id: 'select', name: 'Select Integration' },
              { id: 'approvals', name: 'Approvals' },
              { id: 'submissions', name: 'Submissions' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Search Bar */}
        <div className="mt-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === 'assigned' ? 'Search assigned integrations...' :
                activeTab === 'select' ? 'Search available integrations...' :
                  activeTab === 'approvals' ? 'Search approvals...' :
                    'Search submissions...'
            }
            className="w-full md:w-96 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            aria-label="Search"
          />
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'select' && renderAvailableIntegrations()}
          {activeTab === 'approvals' && renderApprovals()}
          {activeTab === 'assigned' && renderAssignedIntegrations()}
          {activeTab === 'submissions' && renderSubmissions()}
        </div>
      </div>

      {/* Modals */}
      <Modal
        isOpen={showIntegrationModal}
        onClose={() => setShowIntegrationModal(false)}
        title="Integration Details"
        size="large"
      >
        <IntegrationDetailsModal
          integration={selectedIntegration}
          onClose={() => setShowIntegrationModal(false)}
        />
      </Modal>

      <Modal
        isOpen={showExtensionModal}
        onClose={() => setShowExtensionModal(false)}
        title="Request Extension"
        size="medium"
      >
        <ExtensionModal
          integrationName={extensionIntegration?.name}
          onSubmit={handleExtensionRequest}
          onClose={() => setShowExtensionModal(false)}
        />
      </Modal>
    </div>
  );
};

export default PartnerDashboard;
