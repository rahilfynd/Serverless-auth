import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import useAuthStore from '../stores/authStore';
import apiService from '../services/apiService';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import DateTimePicker from '../components/DateTimePicker';
import BolticLogo from '../assets/Boltic_Logomark.svg';

const AdminDashboard = () => {
  const { logout, email } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [approvals, setApprovals] = useState([]);
  const [filter, setFilter] = useState('none');
  const [showDateTimePicker, setShowDateTimePicker] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState(null);

  useEffect(() => {
    loadApprovals();
  }, [filter]);

  const loadApprovals = async () => {
    setLoading(true);
    try {
      const data = await apiService.getAdminApprovals(filter === 'none' ? 'none' : filter);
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
    setLoading(true);
    try {
      const result = await apiService.rejectRequest(approval.approval_id, approval.type === 'extension');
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
    if (loading) return <Loader text="Loading approvals..." />;
    
    if (approvals.length === 0) {
      return <EmptyState title="No approvals found" description="No approvals match the selected filter." />;
    }

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Approval Requests</h3>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="none">All</option>
            <option value="true">Approved</option>
            <option value="false">Rejected</option>
            <option value="no_status">Pending</option>
          </select>
        </div>
        
        <div className="grid gap-4">
          {approvals.map((approval) => (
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="inline-flex items-center justify-center">
                <img src={BolticLogo} alt="Boltic Logo" className="w-14 h-14" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-gray-600">Welcome, {email}</p>
              </div>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="btn-boltic-danger"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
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
    </div>
  );
};

export default AdminDashboard;
