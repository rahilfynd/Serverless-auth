import useAuthStore from '../stores/authStore';

const API_BASE_URLS = {
  AUTH: 'https://asia-south1.workflow.boltic.app/1d9bea84-23d6-4112-9abf-b01782a57cce',
  PARTNER: 'https://asia-south1.workflow.boltic.app/0aae10d7-0e8f-44a1-8c85-687f078cf6b9',
  ADMIN: 'https://asia-south1.workflow.boltic.app/ccc8e6d9-06f7-4c1a-a500-91422450c388',
  REGISTER: 'https://asia-south1.workflow.boltic.app/9f9e82f6-9fa5-4bb3-a45b-15961779f677',
};

class ApiService {
  async makeRequest(url, options = {}) {
    const authStore = useAuthStore.getState();
    const headers = {
      'Content-Type': 'application/json',
      ...authStore.getAuthHeaders(),
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      authStore.logout();
      throw new Error('Unauthorized');
    }

    return response;
  }

  // Partner APIs
  async getIntegrationsByPriority(priority) {
    const url = `${API_BASE_URLS.PARTNER}/integrations${priority ? `?priority=${priority}` : ''}`;
    const response = await this.makeRequest(url);
    return response.json();
  }

  async getApprovals() {
    const url = `${API_BASE_URLS.PARTNER}/integrations?selected=true`;
    const response = await this.makeRequest(url);
    return response.json();
  }

  async getAssignedIntegrations() {
    const url = `${API_BASE_URLS.PARTNER}/integrations`;
    const response = await this.makeRequest(url);
    return response.json();
  }

  async selectIntegration(integrationId) {
    const url = `${API_BASE_URLS.PARTNER}/integrations`;
    const response = await this.makeRequest(url, {
      method: 'POST',
      body: JSON.stringify({ integration_id: integrationId }),
    });
    return response.json();
  }

  async submitIntegration(integrationId) {
    const authStore = useAuthStore.getState();
    const url = `${API_BASE_URLS.PARTNER}/integrations`;
    const response = await this.makeRequest(url, {
      method: 'POST',
      body: JSON.stringify({
        email: authStore.email,
        integration_id: integrationId,
        status: 'submitted',
      }),
    });
    return response.json();
  }

  async extendIntegration(integrationId, reason) {
    const authStore = useAuthStore.getState();
    const url = `${API_BASE_URLS.PARTNER}/integrations`;
    const response = await this.makeRequest(url, {
      method: 'POST',
      body: JSON.stringify({
        email: authStore.email,
        integration_id: integrationId,
        status: 'extension',
        reason: reason,
      }),
    });
    return response.json();
  }

  async releaseIntegration(integrationId) {
    const authStore = useAuthStore.getState();
    const url = `${API_BASE_URLS.PARTNER}/integrations`;
    const response = await this.makeRequest(url, {
      method: 'POST',
      body: JSON.stringify({
        email: authStore.email,
        integration_id: integrationId,
        status: 'release',
      }),
    });
    return response.json();
  }

  async resubmitIntegration(integrationId) {
    const authStore = useAuthStore.getState();
    const url = `${API_BASE_URLS.PARTNER}/integrations`;
    const response = await this.makeRequest(url, {
      method: 'POST',
      body: JSON.stringify({
        email: authStore.email,
        integration_id: integrationId,
        status: 'resubmit',
      }),
    });
    return response.json();
  }

  // Auth - Register
  async registerUser(email, password) {
    const url = `${API_BASE_URLS.REGISTER}/register`;
    const response = await this.makeRequest(url, {
      method: 'POST',
      // Do not attach auth headers for register
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return response.json();
  }

  // Admin APIs
  async getAdminApprovals(isApproved) {
    const url = `${API_BASE_URLS.ADMIN}/admin${isApproved ? `?is_approved=${isApproved}` : ''}`;
    const response = await this.makeRequest(url);
    return response.json();
  }

  async approveRequest(approvalId, isExtension = false, endTime = null, triggers = null) {
    const url = `${API_BASE_URLS.ADMIN}/admin`;
    const body = {
      approval: 'true',
      approval_id: approvalId,
    };

    if (isExtension && endTime) {
      body.extension = {
        end_time: endTime,
      };
    }

    // if triggers provided (e.g. for assignment approvals), include them in request body
    if (triggers) {
      body.triggers = triggers;
    }

    const response = await this.makeRequest(url, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.json();
  }

  async rejectRequest(approvalId, isExtension = false, reassign = null) {
    const url = `${API_BASE_URLS.ADMIN}/admin`;
    const body = {
      approval: 'false',
      approval_id: approvalId,
    };

    if (isExtension) {
      // Map boolean to the string values expected by backend
      body.reassign = reassign ? 'true' : 'false';
    }

    const response = await this.makeRequest(url, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.json();
  }
}

export default new ApiService();
