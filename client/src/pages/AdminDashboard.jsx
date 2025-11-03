import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useAuthStore from '../stores/authStore';
import apiService from '../services/apiService';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import DateTimePicker from '../components/DateTimePicker';
import BolticLogo from '../assets/Boltic_Dark.svg';

const AdminDashboard = () => {
  const { logout, email } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [approvals, setApprovals] = useState([]);
  // const [filter, setFilter] = useState('none'); // replaced by tabs
  const [showDateTimePicker, setShowDateTimePicker] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState(null);
  // New: assignment price modal state
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [priceInputs, setPriceInputs] = useState([]); // array of strings/numbers mapped to triggers
  const [searchQuery, setSearchQuery] = useState('');

  // Tabs for approval status
  const [activeTab, setActiveTab] = useState('pending'); // approved | rejected | pending

  // Profile dropdown state
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);

  // Reassign modal state
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [reassignValue, setReassignValue] = useState('false');

  useEffect(() => {
    loadApprovals();
  }, [activeTab]);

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

  const loadApprovals = async () => {
    setLoading(true);
    try {
      // map activeTab to api query value
      const tabToQuery = activeTab === 'approved' ? 'true' : activeTab === 'rejected' ? 'false' : 'no_status';
      const data = await apiService.getAdminApprovals(tabToQuery);
      setApprovals(data.approvals || []);
    } catch (error) {
      toast.error('Failed to load approvals');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (approval) => {
    if (approval.type === 'extension') {
      setSelectedApproval(approval);
      setShowDateTimePicker(true);
      return;
    }

    // If assignment, open a modal to collect price per trigger/action
    if (approval.type === 'assignment') {
      setSelectedApproval(approval);
      // initialize price inputs (preserve existing price if present)
      const initial = (approval.triggers || []).map((t) =>
        t.price !== undefined && t.price !== null ? String(t.price) : ''
      );
      setPriceInputs(initial);
      setShowPriceModal(true);
      return;
    }

    setLoading(true);
    try {
      const result = await apiService.approveRequest(approval.approval_id);
      if (result.success) {
        toast.success(result.message);
        loadApprovals();
      } else {
        toast.error(result.message || 'Failed to approve request');
      }
    } catch (error) {
      toast.error('Failed to approve request');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (approval) => {
    if (approval.type === 'extension') {
      setSelectedApproval(approval);
      setShowReassignModal(true);
      return;
    }
    setLoading(true);
    try {
      const result = await apiService.rejectRequest(approval.approval_id, false);
      if (result.success) {
        toast.success(result.message);
        loadApprovals();
      } else {
        toast.error(result.message || 'Failed to reject request');
      }
    } catch (error) {
      toast.error('Failed to reject request');
    } finally {
      setLoading(false);
    }
  };

  const handleExtensionApprove = async (endTime) => {
    if (!selectedApproval) return;

    setLoading(true);
    try {
      const result = await apiService.approveRequest(selectedApproval.approval_id, true, endTime);
      if (result.success) {
        toast.success(result.message);
        loadApprovals();
        setShowDateTimePicker(false);
        setSelectedApproval(null);
      } else {
        toast.error(result.message || 'Failed to approve extension');
      }
    } catch (error) {
      toast.error('Failed to approve extension');
    } finally {
      setLoading(false);
    }
  };

  // Handle approve for assignment after collecting prices
  const handleAssignmentApprove = async () => {
    if (!selectedApproval) return;
    const triggers = selectedApproval.triggers || [];

    // Validate all price inputs present and numeric >= 0
    for (let i = 0; i < triggers.length; i++) {
      const v = (priceInputs[i] || '').toString().trim();
      if (v === '') {
        toast.error('Please enter price for all triggers/actions');
        return;
      }
      if (isNaN(Number(v))) {
        toast.error('Please enter valid numeric price values');
        return;
      }
    }

    // Build triggers with price
    const triggersWithPrice = triggers.map((t, i) => ({
      ...t,
      price: Number(priceInputs[i]),
    }));

    setLoading(true);
    try {
      const result = await apiService.approveRequest(selectedApproval.approval_id, false, null, triggersWithPrice);
      if (result.success) {
        toast.success(result.message);
        loadApprovals();
        setShowPriceModal(false);
        setSelectedApproval(null);
        setPriceInputs([]);
      } else {
        toast.error(result.message || 'Failed to approve assignment');
      }
    } catch (error) {
      toast.error('Failed to approve assignment');
    } finally {
      setLoading(false);
    }
  };

  // update price input — allow only digits and one dot, trim to 2 decimals
  const updatePriceInput = (index, value) => {
    if (value === '') {
      setPriceInputs(prev => {
        const copy = [...prev];
        copy[index] = '';
        return copy;
      });
      return;
    }
    // remove non-digit/non-dot chars
    let cleaned = value.replace(/[^0-9.]/g, '');
    // allow only one dot
    const parts = cleaned.split('.');
    if (parts.length > 2) cleaned = parts.shift() + '.' + parts.join('');
    // limit to 2 decimal places
    if (cleaned.includes('.')) {
      const [intPart, decPart] = cleaned.split('.');
      cleaned = intPart + '.' + decPart.slice(0, 2);
    }
    setPriceInputs(prev => {
      const copy = [...prev];
      copy[index] = cleaned;
      return copy;
    });
  };

  const handleReassignReject = async () => {
    if (!selectedApproval) return;
    setShowReassignModal(false);
    setLoading(true);
    try {
      const result = await apiService.rejectRequest(selectedApproval.approval_id, true, reassignValue === 'true');
      if (result.success) {
        toast.success(result.message);
        loadApprovals();
      } else {
        toast.error(result.message || 'Failed to reject request');
      }
    } catch (error) {
      toast.error('Failed to reject request');
    } finally {
      setLoading(false);
      setSelectedApproval(null);
      setReassignValue('false');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'true': return 'bg-green-100 text-green-800';
      case 'false': return 'bg-red-100 text-red-800';
      case 'no_status': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'true': return 'Approved';
      case 'false': return 'Rejected';
      case 'no_status': return 'Pending';
      default: return status;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'assignment': return 'bg-blue-100 text-blue-800';
      case 'submission': return 'bg-purple-100 text-purple-800';
      case 'extension': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderApprovals = () => {
    if (loading) {
      const loadingText =
        activeTab === 'approved'
          ? 'Loading approved requests...'
          : activeTab === 'rejected'
          ? 'Loading rejected requests...'
          : 'Loading pending requests...';
      return <Loader text={loadingText} />;
    }

    const query = searchQuery.trim().toLowerCase();
    const list = query
      ? approvals.filter(
          (a) =>
            (a.integration_name || '').toLowerCase().includes(query) ||
            (a.requester || '').toLowerCase().includes(query) ||
            (a.type || '').toLowerCase().includes(query)
        )
      : approvals;

    if (list.length === 0) {
      return (
        <EmptyState
          title="No approvals found"
          description="No approvals match the selected tab or search."
        />
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Approval Requests</h3>
        </div>
        
        <div className="grid gap-4">
          {list.map((approval) => (
            <div key={approval.approval_id} className="card-boltic p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="text-lg font-medium text-gray-900">{approval.integration_name}</h4>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(approval.type)}`}>
                      {approval.type}
                    </span>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(approval.status)}`}>
                      {getStatusText(approval.status)}
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><strong>Requester:</strong> {approval.requester}</p>
                    <p><strong>Integration ID:</strong> {approval.integration_id}</p>
                    {approval.type === 'extension' && approval.reason && (
                      <div className="mt-2 p-3 bg-gray-50 rounded-md">
                        <p><strong>Reason:</strong></p>
                        <p className="text-gray-700">{approval.reason}</p>
                      </div>
                    )}
                    {/* Triggers/actions are shown only inside the Approve (price) modal */}
                 </div>
                </div>
                
                {approval.status === 'no_status' && (
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleApprove(approval)}
                      disabled={loading}
                      className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(approval)}
                      disabled={loading}
                      className="btn-boltic-danger text-sm px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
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
              <div className="inline-flex items-center justify-center">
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
                  <span className="text-xs font-medium text-gray-900 truncate">Admin Dashboard</span>
                  <span className="text-xs text-gray-600 truncate">{email}</span>
                </span>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="ml-1"><path d="M6 8l4 4 4-4" stroke="#666" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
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

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tabs for status */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'pending', name: 'Pending' },
              { id: 'approved', name: 'Approved' },
              { id: 'rejected', name: 'Rejected' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Search */}
        <div className="mb-4 mt-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by integration, requester, type..."
            className="w-full md:w-96 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            aria-label="Search"
          />
        </div>
        {renderApprovals()}
      </div>

      {/* DateTime Picker Modal */}
      <Modal
        isOpen={showDateTimePicker}
        onClose={() => {
          setShowDateTimePicker(false);
          setSelectedApproval(null);
        }}
        title="Approve Extension"
        size="medium"
      >
        <DateTimePicker
          onSelect={handleExtensionApprove}
          onClose={() => {
            setShowDateTimePicker(false);
            setSelectedApproval(null);
          }}
        />
      </Modal>

      {/* Assignment - Price Modal */}
      <Modal
        isOpen={showPriceModal}
        onClose={() => {
          setShowPriceModal(false);
          setSelectedApproval(null);
          setPriceInputs([]);
        }}
        title="Set prices for Triggers & Actions"
        size="medium"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-700">Enter price for each trigger/action (all fields required).</p>
          <div className="space-y-3 max-h-72 overflow-auto pr-2">
            {(selectedApproval?.triggers || []).map((t, idx) => (
              <div key={idx} className="p-3 bg-gray-50 rounded-md">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{t.operation}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-800">{t.typeOfOperation}</span>
                    </div>
                    {t.typeOfAction && (
                      <p className="text-xs text-gray-600 mt-1">{t.description}</p>
                    )}
                    {/* Action Type intentionally hidden per UI requirement */}
                  </div>
                  <div className="ml-4 w-36">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={priceInputs[idx] ?? ''}
                      onChange={(e) => updatePriceInput(idx, e.target.value)}
                      placeholder="Price (e.g. 99.99)"
                      className="w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => {
                setShowPriceModal(false);
                setSelectedApproval(null);
                setPriceInputs([]);
              }}
              className="btn-boltic-secondary px-4 py-1"
              type="button"
            >
              Cancel
            </button>
            <button
              onClick={handleAssignmentApprove}
              className="btn-boltic-primary px-4 py-1"
              disabled={loading}
            >
              Approve with Prices
            </button>
          </div>
        </div>
      </Modal>
+
      {/* Reassign Modal */}
      <Modal
        isOpen={showReassignModal}
        onClose={() => setShowReassignModal(false)}
        title="Reject Extension"
        size="medium"
      >
        <div>
          <div className="mb-4">
            <label className="block font-medium text-gray-800 mb-2">Should this integration be reassigned?</label>
            <div className="flex items-center gap-6">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="reassign"
                  value="true"
                  checked={reassignValue === 'true'}
                  onChange={() => setReassignValue('true')}
                  className="mr-1"
                />
                Yes
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="reassign"
                  value="false"
                  checked={reassignValue === 'false'}
                  onChange={() => setReassignValue('false')}
                  className="mr-1"
                />
                No
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowReassignModal(false)}
              className="btn-boltic-secondary px-4 py-1"
              type="button"
            >
              Cancel
            </button>
            <button
              onClick={handleReassignReject}
              className="btn-boltic-danger px-4 py-1"
              disabled={loading}
            >
              Reject
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
