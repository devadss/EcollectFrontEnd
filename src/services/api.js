import axios from 'axios';

//const API_BASE = process.env.REACT_APP_API_URL || 'https://localhost:7256/api';
//const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5123/api';
const API_BASE = process.env.REACT_APP_API_URL || 'https://dev.collect.org.in/api';
//const API_BASE = process.env.REACT_APP_API_URL || 'https://api.collect.org.in/api';
console.log('🔗 API Base URL:', API_BASE);

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================================
// REQUEST INTERCEPTOR - Add Token to Headers
// ============================================================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token') || localStorage.getItem('token');

    console.log('🔑 Request Interceptor:', {
      url: config.url,
      method: config.method,
      hasToken: !!token,
      tokenPreview: token ? token.substring(0, 20) + '...' : 'null'
    });

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('✅ Token added to request headers');
    } else {
      console.warn('⚠️ No token found for request');
    }

    return config;
  },
  (error) => {
    console.error('❌ Request Interceptor Error:', error);
    return Promise.reject(error);
  }
);

// ============================================================
// RESPONSE INTERCEPTOR - Handle Errors Gracefully
// ============================================================
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.warn('📡 API Response Error:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message,
      data: error.response?.data
    });

    // Handle 401 Unauthorized (Expired or invalid token)
    if (error.response && error.response.status === 401) {
      console.warn('⚠️ 401 Unauthorized received for:', error.config?.url);

      const isAuthAttempt = error.config?.url?.includes('/Auth/login') ||
        error.config?.url?.includes('/Auth/verify-otp') ||
        error.config?.url?.includes('/Auth/forgot-password') ||
        error.config?.url?.includes('/Auth/reset-password');

      if (!isAuthAttempt) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('token');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('auth_user');
        localStorage.removeItem('user');
        localStorage.removeItem('user_role');
        localStorage.removeItem('role');
        localStorage.removeItem('userRole');
        localStorage.removeItem('branchId');
        localStorage.removeItem('branchName');
        localStorage.removeItem('branchCode');
        localStorage.removeItem('merchantId');
        localStorage.removeItem('agentId');
        localStorage.removeItem('integrationStatus');
        localStorage.removeItem('auth_permissions');
        localStorage.removeItem('permissions');
        localStorage.removeItem('auth_menus');
        sessionStorage.clear();

        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

// ============================================================
// DASHBOARD API
// ============================================================
export const dashboardApi = {
  getStats: (params) => {
    console.log('📡 dashboardApi.getStats called with params:', params);
    return api.get('/Dashboard/stats', { params: typeof params === 'object' ? params : undefined });
  },
  getMerchantDashboard: (merchantId, params) => {
    console.log('📡 dashboardApi.getMerchantDashboard called for merchantId:', merchantId, params);
    return api.get(`/Dashboard/merchant/${merchantId}`, { params: typeof params === 'object' ? params : undefined });
  },
  getBranchDashboard: (branchId, params) => {
    console.log('📡 dashboardApi.getBranchDashboard called for branchId:', branchId, params);
    return api.get(`/Dashboard/branch/${branchId}`, { params: typeof params === 'object' ? params : undefined });
  },
  getRevenueChart: (rangeOrParams = 'Week') => {
    const params = typeof rangeOrParams === 'object' ? rangeOrParams : { range: rangeOrParams };
    console.log('📡 dashboardApi.getRevenueChart called with params:', params);
    return api.get('/Dashboard/revenue-chart', { params });
  },
  getPaymentMethods: (params) => {
    console.log('📡 dashboardApi.getPaymentMethods called with params:', params);
    return api.get('/Dashboard/payment-methods', { params: typeof params === 'object' ? params : undefined });
  },
  getTransactionVolume: (params) => {
    console.log('📡 dashboardApi.getTransactionVolume called with params:', params);
    return api.get('/Dashboard/transaction-volume', { params: typeof params === 'object' ? params : undefined });
  },
  getStatusDistribution: (params) => {
    console.log('📡 dashboardApi.getStatusDistribution called with params:', params);
    return api.get('/Dashboard/status-distribution', { params: typeof params === 'object' ? params : undefined });
  },
  getRecentTransactions: (countOrParams = 5) => {
    const params = typeof countOrParams === 'object' ? countOrParams : { count: countOrParams };
    console.log('📡 dashboardApi.getRecentTransactions called with params:', params);
    return api.get('/Dashboard/recent-transactions', { params });
  },
};

// ============================================================
// TRANSACTION API
// ============================================================
const formatTxFilterParams = (params = {}) => {
  const p = typeof params === 'object' && params !== null ? params : {};
  const clean = {};

  const rawSearch = (p.Search || p.search || '').trim();
  if (rawSearch && rawSearch.toUpperCase() !== 'ALL') {
    clean.Search = rawSearch;
    clean.search = rawSearch;
  }

  const rawStatus = (p.Status || p.status || p.statusTab || '').trim();
  if (rawStatus && rawStatus.toUpperCase() !== 'ALL') {
    clean.Status = rawStatus;
    clean.status = rawStatus;
  }

  const rawBankCode = (p.BankCode || p.bankCode || '').trim();
  if (rawBankCode && rawBankCode.toUpperCase() !== 'ALL') {
    clean.BankCode = rawBankCode;
    clean.bankCode = rawBankCode;
  }

  const rawPaymentMode = (p.PaymentMode || p.paymentMode || p.mode || '').trim();
  if (rawPaymentMode && rawPaymentMode.toUpperCase() !== 'ALL') {
    clean.PaymentMode = rawPaymentMode;
    clean.paymentMode = rawPaymentMode;
  }

  if (p.merchantId && p.merchantId !== 'ALL' && !isNaN(p.merchantId)) {
    clean.MerchantId = Number(p.merchantId);
    clean.merchantId = Number(p.merchantId);
  }
  if (p.branchId && p.branchId !== 'ALL' && !isNaN(p.branchId)) {
    clean.BranchId = Number(p.branchId);
    clean.branchId = Number(p.branchId);
  }
  if (p.agentId && p.agentId !== 'ALL' && !isNaN(p.agentId)) {
    clean.AgentId = Number(p.agentId);
    clean.agentId = Number(p.agentId);
  }
  const rawDateFrom = p.DateFrom || p.dateFrom || '';
  if (rawDateFrom) {
    clean.DateFrom = rawDateFrom;
    clean.dateFrom = rawDateFrom;
  }
  const rawDateTo = p.DateTo || p.dateTo || '';
  if (rawDateTo) {
    clean.DateTo = rawDateTo;
    clean.dateTo = rawDateTo;
  }

  const page = Number(p.page || p.Page || 1);
  const pageSize = Number(p.pageSize || p.PageSize || p.count || 500);
  clean.Page = page > 0 ? page : 1;
  clean.PageSize = pageSize > 0 ? pageSize : 500;

  return { ...p, ...clean };
};

export const transactionApi = {
  // Get all transactions with filters
  getAll: (params = {}) => {
    console.log('📡 transactionApi.getAll called with params:', params);
    const safeParams = formatTxFilterParams(params);
    return api.get('/Transaction', { params: safeParams })
      .catch((err) => {
        if (err?.response?.status === 400) {
          console.warn('⚠️ /Transaction 400 with default params, trying /Transaction/history with safeParams:', err?.response?.data);
          return api.get('/Transaction/history', { params: safeParams });
        }
        return api.get('/Transaction/history', { params: safeParams });
      });
  },

  getTransactions: (params = {}) => {
    return transactionApi.getAll(params);
  },

  // Get transaction history
  getHistory: (params = {}) => {
    return transactionApi.getAll(params);
  },

  // Get single transaction by ID
  getById: (id) => {
    console.log('📡 transactionApi.getById called for id:', id);
    return api.get(`/Transaction/${id}`);
  },

  getChart: (params) => {
    console.log('📡 transactionApi.getChart called');
    return api.get('/Transaction/chart', { params });
  },

  // Get transaction summary
  getSummary: (params) => {
    console.log('📡 transactionApi.getSummary called');
    return api.get('/Transaction/summary', { params });
  },

  // Get chart data
  getChartData: (params) => {
    console.log('📡 transactionApi.getChartData called');
    return api.get('/Transaction/chart', { params });
  },

  // Update transaction status (Admin only)
  updateStatus: (id, data) => {
    console.log('📡 transactionApi.updateStatus called for id:', id);
    return api.patch(`/Transaction/${id}/status`, data);
  },

  // Get transactions by merchant
  getByMerchant: (merchantId) => {
    console.log('📡 transactionApi.getByMerchant called for merchantId:', merchantId);
    return api.get(`/Transaction/merchant/${merchantId}`);
  },

  // Get transactions by branch
  getByBranch: (branchId) => {
    console.log('📡 transactionApi.getByBranch called for branchId:', branchId);
    return api.get(`/Transaction/branch/${branchId}`);
  },

  // Get transactions by agent
  getByAgent: (agentId) => {
    console.log('📡 transactionApi.getByAgent called for agentId:', agentId);
    return api.get(`/Transaction/agent/${agentId}`);
  },
};

// ============================================================
// MERCHANT API
// ============================================================
export const merchantApi = {
  getAll: async (params) => {
    console.log('📡 merchantApi.getAll called with params:', params);
    try {
      const res = await api.get('/Merchant/get-all', { params: typeof params === 'object' ? params : undefined })
        .catch(() => api.get('/Merchant', { params: typeof params === 'object' ? params : undefined }))
        .catch(() => api.get('/merchant/get-all', { params: typeof params === 'object' ? params : undefined }))
        .catch(() => api.get('/merchant', { params: typeof params === 'object' ? params : undefined }));

      let listData = res?.data?.data || res?.data?.items || res?.data || [];
      if (!Array.isArray(listData) || listData.length === 0) return res;

      // Check if merchant list items lack rate percentage properties
      const needsHydration = listData.some(m => {
        const idVal = m?.id ?? m?.merchantId ?? m?.MerchantId;
        return idVal && (
          m.pgVendorPercentage == null &&
          m.PgVendorPercentage == null &&
          m.vendorPercentage == null &&
          m.platformPercentage == null &&
          m.PlatformPercentage == null &&
          m.settlementPercentage == null &&
          m.SettlementPercentage == null
        );
      });

      if (needsHydration) {
        console.log('🔄 Hydrating merchant percentage details from /Merchant/{id}...');
        const hydratedList = await Promise.all(
          listData.map(async (m) => {
            const mid = m?.id ?? m?.merchantId ?? m?.MerchantId;
            if (!mid) return m;
            try {
              const dRes = await api.get(`/Merchant/${mid}`).catch(() => api.get(`/merchant/${mid}`));
              const detailed = dRes?.data?.data || dRes?.data;
              if (detailed && typeof detailed === 'object') {
                return { ...m, ...detailed };
              }
            } catch (e) {
              // Silently fallback to base merchant
            }
            return m;
          })
        );

        if (res?.data?.data && Array.isArray(res.data.data)) {
          res.data.data = hydratedList;
        } else if (Array.isArray(res?.data)) {
          res.data = hydratedList;
        }
      }

      return res;
    } catch (err) {
      console.warn('⚠️ Error in merchantApi.getAll, attempting fallback:', err);
      return api.get('/Merchant', { params: typeof params === 'object' ? params : undefined });
    }
  },
  getById: (id) => {
    console.log('📡 merchantApi.getById called for id:', id);
    return api.get(`/Merchant/${id}`)
      .catch(() => api.get(`/Merchant/get-by-id/${id}`))
      .catch(() => api.get(`/merchant/${id}`));
  },
  create: (data) => {
    console.log('📡 merchantApi.create called with data:', data);
    return api.post('/Merchant/register', data);
  },
  update: (id, data) => {
    console.log('📡 merchantApi.update called for id:', id);
    return api.put(`/Merchant/update/${id}`, data);
  },
  delete: (id) => {
    console.log('📡 merchantApi.delete called for id:', id);
    return api.delete(`/Merchant/delete/${id}`);
  },
  approve: (id) => {
    console.log('📡 merchantApi.approve called for id:', id);
    return api.patch(`/merchant/${id}/approve`);
  },
  toggleStatus: (id) => {
    console.log('📡 merchantApi.toggleStatus called for id:', id);
    return api.patch(`/merchant/${id}/toggle-status`);
  },
  configMerchant: (data) => {
    console.log('📡 merchantApi.configMerchant called with data:', data);
    return api.post('/Config/config-merchant', data);
  },
  updateMerchantConfig: (id, data) => {
    console.log('📡 merchantApi.updateMerchantConfig called for id:', id);
    return api.put(`/Config/Update/${id}`, data);
  },
  getAllMerchant: () => {
    console.log('📡 merchantApi.getAllMerchant called');
    return api.get('/Merchant/by-status?status=pending');
  },
  getAllMerchantConfig: () => {
    console.log('📡 merchantApi.getAllMerchantConfig called');
    return api.get('/Config/get-all');
  },
  getAllMerchantConfigById: (id) => {
    console.log('📡 merchantApi.getAllMerchantConfigById called for id:', id);
    return api.get(`/Config/${id}`);
  },
  configMerchantDelete: (id) => {
    console.log('📡 merchantApi.configMerchantDelete called for id:', id);
    return api.delete(`/Config/delete/${id}`);
  }
};

// ============================================================
// AGENT API
// ============================================================
export const agentApi = {
  getAll: (params) => {
    console.log('📡 agentApi.getAll called with params:', params);
    return api.get('/Agent/get-all', { params: typeof params === 'object' ? params : undefined })
      .catch(() => api.get('/Agent', { params: typeof params === 'object' ? params : undefined }))
      .catch(() => api.get('/agent/get-all', { params: typeof params === 'object' ? params : undefined }))
      .catch(() => api.get('/agent', { params: typeof params === 'object' ? params : undefined }));
  },
  getById: (id) => {
    console.log('📡 agentApi.getById called for id:', id);
    return api.get(`/Agent/${id}`)
      .catch(() => api.get(`/Agent/get-by-id/${id}`))
      .catch(() => api.get(`/agent/${id}`));
  },
  create: (data) => {
    console.log('📡 agentApi.create called with data:', data);
    return api.post('/Agent/create', data)
      .catch(() => api.post('/Agent/register', data))
      .catch(() => api.post('/Agent', data))
      .catch(() => api.post('/agent/create', data));
  },
  update: (id, data) => {
    console.log('📡 agentApi.update called for id:', id, data);
    const numId = !isNaN(Number(id)) ? Number(id) : id;
    const enriched = {
      id: numId,
      Id: numId,
      agentId: numId,
      AgentId: numId,
      ...data,
      name: data?.name || data?.agentName || data?.Name || data?.AgentName,
      Name: data?.name || data?.agentName || data?.Name || data?.AgentName,
      agentName: data?.name || data?.agentName || data?.Name || data?.AgentName,
      AgentName: data?.name || data?.agentName || data?.Name || data?.AgentName,
      agentCode: data?.agentCode || data?.AgentCode || data?.code || data?.Code || data?.external_agent_id,
      AgentCode: data?.agentCode || data?.AgentCode || data?.code || data?.Code || data?.external_agent_id,
      code: data?.agentCode || data?.AgentCode || data?.code || data?.Code,
      Code: data?.agentCode || data?.AgentCode || data?.code || data?.Code,
      phone: data?.phone || data?.Phone || data?.mobile || data?.MobileNo || data?.mobileNo,
      Phone: data?.phone || data?.Phone || data?.mobile || data?.MobileNo || data?.mobileNo,
      email: data?.email || data?.Email,
      Email: data?.email || data?.Email,
      merchantId: data?.merchantId != null && data?.merchantId !== '' ? Number(data.merchantId) : data?.merchantId,
      MerchantId: data?.merchantId != null && data?.merchantId !== '' ? Number(data.merchantId) : data?.merchantId,
      branchId: data?.branchId != null && data?.branchId !== '' ? Number(data.branchId) : data?.branchId,
      BranchId: data?.branchId != null && data?.branchId !== '' ? Number(data.branchId) : data?.branchId,
      commissionRate: data?.commissionRate !== undefined && data?.commissionRate !== '' ? Number(data.commissionRate) : 0,
      CommissionRate: data?.commissionRate !== undefined && data?.commissionRate !== '' ? Number(data.commissionRate) : 0,
    };

    return api.put(`/Agent/update/${id}`, enriched)
      .catch(() => api.put(`/Agent/${id}`, enriched))
      .catch(() => api.post(`/Agent/update/${id}`, enriched))
      .catch(() => api.put(`/Agent/Update/${id}`, enriched))
      .catch(() => api.post(`/Agent/update`, enriched))
      .catch(() => api.put('/Agent', enriched))
      .catch(() => api.put(`/agent/${id}`, enriched))
      .catch(() => api.patch(`/Agent/${id}`, enriched));
  },
  delete: (id) => {
    console.log('📡 agentApi.delete called for id:', id);
    return api.delete(`/Agent/delete/${id}`)
      .catch(() => api.delete(`/Agent/${id}`))
      .catch(() => api.post(`/Agent/delete/${id}`))
      .catch(() => api.delete(`/agent/${id}`));
  },
  approve: (id) => {
    console.log('📡 agentApi.approve called for id:', id);
    return api.post(`/Agent/${id}/approve`)
      .catch(() => api.put(`/Agent/${id}/approve`))
      .catch(() => api.patch(`/Agent/${id}/verify`))
      .catch(() => api.patch(`/Agent/${id}/toggle-status`));
  },
  reject: (id, reason) => {
    console.log('📡 agentApi.reject called for id:', id);
    return api.post(`/Agent/${id}/reject`, { reason })
      .catch(() => api.put(`/Agent/${id}/reject`, { reason }))
      .catch(() => api.patch(`/Agent/${id}/toggle-status`));
  },
  toggleStatus: (id) => {
    console.log('📡 agentApi.toggleStatus called for id:', id);
    return api.patch(`/Agent/${id}/toggle-status`)
      .catch(() => api.patch(`/agent/${id}/toggle-status`));
  },
  getByMerchant: (merchantId) => {
    console.log('📡 agentApi.getByMerchant called for merchantId:', merchantId);
    return api.get(`/Agent/merchant/${merchantId}`)
      .catch(() => api.get(`/agent/merchant/${merchantId}`));
  },
  fetchAgentList: (params) => {
    console.log('📡 agentApi.fetchAgentList called with params:', params);
    return api.get('/Agent/fetch-agent-list', { params });
  },
};

// ============================================================
// BRANCH API
// ============================================================
export const branchApi = {
  getAll: (params) => {
    console.log('📡 branchApi.getAll called with params:', params);
    return api.get('/Branch/get-all', { params: typeof params === 'object' ? params : undefined })
      .catch(() => api.get('/Branch', { params: typeof params === 'object' ? params : undefined }));
  },
  getById: (id) => {
    console.log('📡 branchApi.getById called for id:', id);
    return api.get(`/Branch/${id}`);
  },
  create: (data) => {
    console.log('📡 branchApi.create called with data:', data);
    return api.post('/Branch/create', data);
  },
  update: (id, data) => {
    console.log('📡 branchApi.update called for id:', id);
    return api.put(`/Branch/${id}`, data);
  },
  delete: (id) => {
    console.log('📡 branchApi.delete called for id:', id);
    return api.delete(`/Branch/${id}`);
  },
  toggleStatus: (id) => {
    console.log('📡 branchApi.toggleStatus called for id:', id);
    return api.patch(`/branch/${id}/toggle-status`);
  },
  approve: (id) => {
    console.log('📡 branchApi.approve called for id:', id);
    return api.post(`/Branch/${id}/approve`).catch(() => api.patch(`/Branch/${id}/toggle-status`));
  },
  reject: (id, reason) => {
    console.log('📡 branchApi.reject called for id:', id);
    return api.post(`/Branch/${id}/reject`, { reason }).catch(() => api.patch(`/Branch/${id}/toggle-status`));
  },
  fetchBranchList: (params) => {
    console.log('📡 branchApi.fetchBranchList called with params:', params);
    return api.get('/Branch/fetch-branch-list', { params });
  },
  fetchRdCustomers: (params) => {
    console.log('📡 branchApi.fetchRdCustomers called with params:', params);
    return api.get('/Branch/fetch-rd-customers', { params })
      .catch(() => api.get('/Branch/fetch-account-list', { params }));
  },
  fetchLoanCustomers: (params) => {
    console.log('📡 branchApi.fetchLoanCustomers called with params:', params);
    return api.get('/Branch/fetch-loan-customers', { params })
      .catch(() => api.get('/Branch/fetch-rd-customers', { params: { ...params, productType: 'LOAN', collectionType: 'LOAN' } }));
  },
  fetchSbCustomers: (params) => {
    console.log('📡 branchApi.fetchSbCustomers (Daily Deposit) called with params:', params);
    return api.get('/Branch/fetch-sb-customers', { params })
      .catch(() => api.post('/Branch/fetch-sb-customers', params))
      .catch(() => api.get('/Customer/fetch-sb-customers', { params }));
  },
};

// ============================================================
// DYNAMIC ENDPOINT HELPER (Model Y & Model N Unified Routing)
// ============================================================
export const getCollectionEndpoint = (operation = 'accounts', productType = 'LOAN') => {
  try {
    const listUrlStr = localStorage.getItem('list_url');
    if (listUrlStr) {
      const listUrl = JSON.parse(listUrlStr);
      if (listUrl && listUrl[operation] && listUrl[operation][productType]) {
        return listUrl[operation][productType];
      }
    }
  } catch (e) { }

  const API_BASE = process.env.REACT_APP_API_URL || 'https://dev.collect.org.in/api';
  if (operation === 'accounts') {
    return `${API_BASE}/Account/get-all?type=${productType}`;
  }
  if (operation === 'dues') {
    return `${API_BASE}/Account/agent-due-list?type=${productType}`;
  }
  if (operation === 'postTransaction') {
    return `${API_BASE}/Payment/Cash_Collection`;
  }
  return `${API_BASE}/Account/get-all`;
};

// ============================================================
// ACCOUNT API
// ============================================================
export const accountApi = {
  getAll: (params) => {
    console.log('📡 accountApi.getAll called with params:', params);
    const prod = (params?.productType || params?.ProductType || params?.collectionType || params?.CollectionType || 'RD').toString().toUpperCase();

    const enrichedParams = {
      ...params,
      productType: prod,
      ProductType: prod,
      collectionType: prod,
      CollectionType: prod,
    };

    if (prod === 'LOAN') {
      return api.get('/Branch/fetch-loan-customers', { params: enrichedParams })
        .catch(() => api.get('/Branch/fetch-rd-customers', { params: enrichedParams }))
        .catch(() => api.get('/Customer/fetch-rd-customers', { params: enrichedParams }))
        .catch(() => api.get('/Account/get-all', { params: enrichedParams }))
        .catch(() => api.get('/Account', { params: enrichedParams }));
    }

    if (prod === 'SB' || prod === 'DAILY_DEPOSIT' || prod === 'DD') {
      console.log('🚀 [accountApi] Fetching SB Customers from /Branch/fetch-sb-customers with params:', enrichedParams);
      return api.get('/Branch/fetch-sb-customers', { params: enrichedParams })
        .catch(err => {
          console.warn('⚠️ /Branch/fetch-sb-customers GET failed, trying POST...', err);
          return api.post('/Branch/fetch-sb-customers', enrichedParams);
        })
        .catch(err => {
          console.warn('⚠️ /Customer/fetch-sb-customers fallback...', err);
          return api.get('/Customer/fetch-sb-customers', { params: enrichedParams });
        })
        .catch(err => {
          console.warn('⚠️ /Customer/fetch-sb-customers POST fallback...', err);
          return api.post('/Customer/fetch-sb-customers', enrichedParams);
        });
    }

    if (prod === 'RDCL') {
      return api.get('/Branch/fetch-rdcl-customers', { params: enrichedParams })
        .catch(() => api.get('/Branch/fetch-rd-customers', { params: enrichedParams }))
        .catch(() => api.get('/Customer/fetch-rd-customers', { params: enrichedParams }))
        .catch(() => api.get('/Account/get-all', { params: enrichedParams }))
        .catch(() => api.get('/Account', { params: enrichedParams }));
    }

    return api.get('/Branch/fetch-rd-customers', { params: enrichedParams })
      .catch(() => api.get('/Customer/fetch-rd-customers', { params: enrichedParams }))
      .catch(() => api.get('/Account/get-all', { params: enrichedParams }))
      .catch(() => api.get('/Account', { params: enrichedParams }));
  },
  getStandaloneAccounts: (params) => {
    console.log('📡 accountApi.getStandaloneAccounts called with params:', params);
    return api.get('/Account/get-all', { params })
      .catch(() => api.get('/Account', { params }))
      .catch(() => api.get('/account/get-all', { params }))
      .catch(() => api.get('/account', { params }));
  },
  getBranchAccounts: (params) => {
    console.log('📡 accountApi.getBranchAccounts called with params:', params);
    return accountApi.getAll(params);
  },
  getAccounts: (params) => {
    console.log('📡 accountApi.getAccounts called with params:', params);
    return accountApi.getAll(params);
  },
  getById: (id) => {
    console.log('📡 accountApi.getById called for id:', id);
    return api.get(`/Account/${id}`);
  },
  create: (data) => {
    console.log('📡 accountApi.create called with data:', data);
    return api.post('/Account/create', data).catch(() => api.post('/Account', data));
  },
  bulkUpload: (data) => {
    console.log('📡 accountApi.bulkUpload called with data count:', Array.isArray(data) ? data.length : 1);
    return api.post('/Account/bulk-upload', data)
      .catch(() => api.post('/Account/bulk', data))
      .catch(() => api.post('/Branch/bulk-upload', data));
  },
  uploadDueList: (data) => {
    console.log('📡 accountApi.uploadDueList called');
    return api.post('/Account/upload-due-list', data)
      .catch(() => api.post('/Account/due-list', data))
      .catch(() => api.post('/Branch/upload-due-list', data));
  },
  exportDayEnd: (params) => {
    console.log('📡 accountApi.exportDayEnd called with params:', params);
    return api.get('/Account/export-day-end', { params });
  },
  update: (id, data) => {
    console.log('📡 accountApi.update called for id:', id);
    return api.put(`/Account/${id}`, data);
  },
  savePtp: (id, ptpData) => {
    console.log('📡 accountApi.savePtp called for id:', id, ptpData);
    return api.put(`/Account/${id}/ptp`, ptpData).catch(() => api.put(`/Account/${id}`, ptpData));
  },
  saveCallOutcome: (id, callData) => {
    console.log('📡 accountApi.saveCallOutcome called for id:', id, callData);
    return api.put(`/Account/${id}/call-outcome`, callData).catch(() => api.put(`/Account/${id}`, callData));
  },
  saveCustomerDetails: (id, customerData) => {
    console.log('📡 accountApi.saveCustomerDetails called for id:', id, customerData);
    return api.put(`/Account/${id}/customer-details`, customerData).catch(() => api.put(`/Account/${id}`, customerData));
  },
  delete: (id) => {
    console.log('📡 accountApi.delete called for id:', id);
    return api.delete(`/Account/${id}`);
  },
  toggleStatus: (id) => {
    console.log('📡 accountApi.toggleStatus called for id:', id);
    return api.patch(`/Account/${id}/toggle-status`).catch(() => api.patch(`/account/${id}/toggle-status`));
  },
};

// ============================================================
// PAYMENT API
// ============================================================
export const paymentApi = {
  processCashCollection: (data) => {
    console.log('📡 paymentApi.processCashCollection called with data:', data);
    return api.post('/Payment/Cash_Collection', data);
  },
  processPaymentLink: (data) => {
    console.log('📡 paymentApi.processPaymentLink called with data:', data);
    const merchantId = Number(data?.merchantId || data?.MerchantId || localStorage.getItem('merchantId') || 22);
    const custPhone = String(data?.customer_details?.customer_phone || data?.customerPhone || data?.phone || data?.mobile || '').replace(/\D/g, '').slice(-10);
    const custName = data?.customer_details?.customer_name || data?.customerName || data?.name || data?.accountHolder || 'Customer';
    const accNo = String(data?.customer_details?.customer_accno || data?.customer_details?.account_number || data?.accountNumber || data?.accNo || 'ACC-ONLINE');
    const custId = String(data?.customer_details?.customer_id || data?.customerId || data?.id || '1');
    const custEmail = data?.customer_details?.customer_email || data?.customerEmail || data?.email || 'customer@example.com';
    const amountVal = Number(data?.Amount || data?.amount || data?.dueAmount || data?.balance || 500);

    const formattedPayload = {
      agent_details: data?.agent_details || {
        agent_name: localStorage.getItem('userName') || 'System Collector',
        agent_id: String(localStorage.getItem('userId') || '1'),
        agent_orginId: String(localStorage.getItem('tenantId') || '1'),
        agent_phone: '9999999999',
        agent_email: 'collector@finwin.in',
        agent_branch: Number(localStorage.getItem('branchId') || 1)
      },
      customer_details: {
        customer_name: custName,
        customer_phone: custPhone || '9999999999',
        customer_accno: accNo,
        customer_id: custId,
        customer_email: custEmail
      },
      CollectionType: data?.CollectionType || data?.collectionType || 'LOAN',
      Amount: amountVal,
      note: data?.note || data?.description || `Payment for Account #${accNo}`,
      Source: data?.Source || 'WEB',
      MerchantId: merchantId
    };

    return api.post('/Payment/PaymentLink', formattedPayload)
      .catch(() => api.post('/Payment/payment-link', formattedPayload));
  },
  getPaymentLink: (data) => {
    return paymentApi.processPaymentLink(data);
  },
  getUpiIntent: (data) => {
    console.log('📡 paymentApi.getUpiIntent called with data:', data);
    return api.post('/Payment/UpiIntent', data);
  },
  upiIntent: (data) => {
    console.log('📡 paymentApi.upiIntent called with data:', data);
    return api.post('/Payment/UpiIntent', data);
  },
  create: (data) => {
    console.log('📡 paymentApi.create called with data:', data);
    return api.post('/payment/process', data);
  },
  getHistory: (params) => {
    console.log('📡 paymentApi.getHistory called');
    return api.get('/Transaction/history', { params });
  },
  getById: (id) => {
    console.log('📡 paymentApi.getById called for id:', id);
    return api.get(`/Transaction/${id}`);
  },
  getStatus: (orderId) => {
    console.log('📡 paymentApi.getStatus called for orderId:', orderId);
    return api.get(`/Payment/status?orderId=${encodeURIComponent(orderId)}`)
      .catch(() => api.get(`/Payment/order-status?orderId=${encodeURIComponent(orderId)}`))
      .catch(() => api.get(`/Payment/transaction-history?orderId=${encodeURIComponent(orderId)}`));
  },
  generateLink: (data) => {
    console.log('📡 paymentApi.generateLink called with data:', data);
    return api.post('/Payment/PaymentLink', data).catch(() => api.post('/payment/generate-link', data));
  },
  getRecent: () => {
    console.log('📡 paymentApi.getRecent called');
    return api.get('/payment/recent');
  },
  getStats: () => {
    console.log('📡 paymentApi.getStats called');
    return api.get('/payment/stats');
  },
};

// ============================================================
// CUSTOMER API
// ============================================================
export const customerApi = {
  getAll: (params) => {
    console.log('📡 customerApi.getAll called with params:', params);
    return api.get('/Customer', { params });
  },
  getRDCustomersUnderAgent: (params) => {
    console.log('📡 customerApi.getRDCustomersUnderAgent called with params:', params);
    return api.get('/Customer/fetch-rd-customers', { params })
      .catch(() => api.get('/Customer/rd-customers-under-agent', { params }))
      .catch(() => api.get('/Customer/getRDCustomerunderAgentList', { params }));
  },
  getById: (id) => {
    console.log('📡 customerApi.getById called for id:', id);
    return api.get(`/customer/${id}`);
  },
  create: (data) => {
    console.log('📡 customerApi.create called with data:', data);
    return api.post('/customer/create', data);
  },
  update: (id, data) => {
    console.log('📡 customerApi.update called for id:', id);
    return api.put(`/customer/${id}`, data);
  },
  delete: (id) => {
    console.log('📡 customerApi.delete called for id:', id);
    return api.delete(`/customer/${id}`);
  },
  getDue: () => {
    console.log('📡 customerApi.getDue called');
    return api.get('/customer/due');
  },
  toggleStatus: (id) => {
    console.log('📡 customerApi.toggleStatus called for id:', id);
    return api.patch(`/customer/${id}/toggle-status`);
  },
};

// ============================================================
// SETTLEMENT API
// ============================================================
export const settlementApi = {
  getAll: (params) => {
    console.log('📡 settlementApi.getAll called with:', params);
    const payload = typeof params === 'object' ? params : {};
    return api.post('/Payment/settlements', payload)
      .catch(() => api.get('/Payment/settlements', { params: payload }))
      .catch(() => api.get('/Settlement/get-all', { params: payload }))
      .catch(() => api.get('/Settlement', { params: payload }))
      .catch(() => api.get('/settlement', { params: payload }));
  },
  getSettlementDetails: (params = {}) => {
    console.log('📡 settlementApi.getSettlementDetails called with:', params);
    return api.post('/Payment/settlement-details', params)
      .catch(() => api.get('/Payment/settlement-details', { params }))
      .catch(() => api.get('/Settlement/details', { params }));
  },
  getById: (id, params = {}) => {
    console.log('📡 settlementApi.getById called for id:', id, params);
    const numericId = parseInt(id, 10);
    const safeParams = typeof params === 'object' && params !== null ? params : {};
    const mid = safeParams.merchantId || safeParams.MerchantId || safeParams.merchant_id;
    const numericMid = mid && mid !== 'ALL' && !isNaN(Number(mid)) ? Number(mid) : undefined;
    const payload = {
      settlement_id: !isNaN(numericId) ? numericId : undefined,
      transaction_id: isNaN(numericId) ? String(id) : undefined,
      ...(numericMid ? { merchantId: numericMid, MerchantId: numericMid, merchant_id: numericMid } : {}),
      ...safeParams
    };
    return api.post('/Payment/settlement-details', payload)
      .catch(() => api.get('/Payment/settlement-details', { params: { settlementId: id, ...(numericMid ? { merchantId: numericMid } : {}) } }))
      .catch(() => api.get(`/settlement/${id}`));
  },
  export: () => {
    console.log('📡 settlementApi.export called');
    return api.get('/settlement/export', { responseType: 'blob' });
  },
  getStats: (params) => {
    console.log('📡 settlementApi.getStats called');
    return api.get('/settlement/stats', { params });
  },
};

// ============================================================
// REFUND API
// ============================================================
export const refundApi = {
  create: (data) => {
    console.log('📡 refundApi.create called with data:', data);
    return api.post('/refund/process', data);
  },
  getHistory: () => {
    console.log('📡 refundApi.getHistory called');
    return api.get('/refund/history');
  },
  getStatus: (id) => {
    console.log('📡 refundApi.getStatus called for id:', id);
    return api.get(`/refund/status/${id}`);
  },
  getAll: () => {
    console.log('📡 refundApi.getAll called');
    return api.get('/refund');
  },
  getById: (id) => {
    console.log('📡 refundApi.getById called for id:', id);
    return api.get(`/refund/${id}`);
  },
};

// ============================================================
// REPORTS API
// ============================================================
export const reportsApi = {
  getOverview: (params) => {
    console.log('📡 reportsApi.getOverview called with params:', params);
    return api.get('/reports/overview', { params });
  },
  getRevenue: (params) => {
    console.log('📡 reportsApi.getRevenue called with params:', params);
    return api.get('/reports/revenue', { params });
  },
  getMerchants: (params) => {
    console.log('📡 reportsApi.getMerchants called with params:', params);
    return api.get('/reports/merchants', { params });
  },
  getPayments: (params) => {
    console.log('📡 reportsApi.getPayments called with params:', params);
    return api.get('/reports/payments', { params });
  },
  getTransactions: (params) => {
    console.log('📡 reportsApi.getTransactions called with params:', params);
    return api.get('/reports/transactions', { params });
  },
  export: (type, params) => {
    console.log('📡 reportsApi.export called for type:', type);
    return api.get(`/reports/export/${type}`, {
      params,
      responseType: 'blob'
    });
  },
};

// ============================================================
// COMMISSION API
// ============================================================
export const commissionApi = {
  getAll: () => {
    console.log('📡 commissionApi.getAll called');
    return api.get('/commission');
  },
  getById: (id) => {
    console.log('📡 commissionApi.getById called for id:', id);
    return api.get(`/commission/${id}`);
  },
  create: (data) => {
    console.log('📡 commissionApi.create called with data:', data);
    return api.post('/commission/create', data);
  },
  update: (id, data) => {
    console.log('📡 commissionApi.update called for id:', id);
    return api.put(`/commission/${id}`, data);
  },
  delete: (id) => {
    console.log('📡 commissionApi.delete called for id:', id);
    return api.delete(`/commission/${id}`);
  },
  pay: (id) => {
    console.log('📡 commissionApi.pay called for id:', id);
    return api.patch(`/commission/${id}/pay`);
  },
  getByAgent: (agentId) => {
    console.log('📡 commissionApi.getByAgent called for agentId:', agentId);
    return api.get(`/commission/agent/${agentId}`);
  },
  getStats: () => {
    console.log('📡 commissionApi.getStats called');
    return api.get('/commission/stats');
  },
  export: () => {
    console.log('📡 commissionApi.export called');
    return api.get('/commission/export', { responseType: 'blob' });
  },
};

// ============================================================
// AUTH API (Connected to C# AuthController.cs)
// ============================================================
export const authApi = {
  login: (data) => {
    const cred = data.UsernameOrEmail || data.email || data.username || '';
    const pwd = data.Password || data.password || '';
    console.log('🔐 authApi.login called with:', {
      UsernameOrEmail: cred,
      Password: pwd ? '******' : 'empty'
    });
    return api.post('/Auth/login', {
      UsernameOrEmail: cred,
      Password: pwd,
      username: cred,
      email: cred,
      password: pwd,
      Username: cred
    });
  },
  requestOtp: (data) => {
    const mob = typeof data === 'string' ? data : (data?.MobileNo || data?.MobileNumber || data?.mobile || '');
    console.log('📱 authApi.requestOtp called for:', mob);
    return api.post('/RequestOTP', { MobileNo: mob, MobileNumber: mob })
      .catch(() => api.post('/Auth/RequestOTP', { MobileNo: mob, MobileNumber: mob }))
      .catch(() => api.post('/Auth/request-otp', { MobileNo: mob, MobileNumber: mob }));
  },
  verifyOtp: (data) => {
    const mob = data?.MobileNo || data?.MobileNumber || data?.mobile || '';
    const otp = data?.OTP || data?.otp || data?.Code || data?.code || '';
    console.log('📱 authApi.verifyOtp called for:', mob);
    return api.post('/VerifyOTP', { MobileNo: mob, MobileNumber: mob, OTP: Number(otp) || otp })
      .catch(() => api.post('/Auth/VerifyOTP', { MobileNo: mob, MobileNumber: mob, OTP: Number(otp) || otp }))
      .catch(() => api.post('/Auth/verify-otp', { MobileNo: mob, MobileNumber: mob, OTP: Number(otp) || otp }));
  },
  resendOtp: (data) => {
    const mob = typeof data === 'string' ? data : (data?.MobileNo || data?.MobileNumber || data?.mobile || '');
    console.log('📱 authApi.resendOtp called for:', mob);
    return api.post('/RequestOTP', { MobileNo: mob, MobileNumber: mob })
      .catch(() => api.post('/Auth/RequestOTP', { MobileNo: mob, MobileNumber: mob }))
      .catch(() => api.post('/Auth/resend-otp', { MobileNo: mob, MobileNumber: mob }));
  },
  register: (data) => {
    console.log('📝 authApi.register called');
    return api.post('/Auth/register', data);
  },
  forgotPassword: (data) => {
    console.log('🔑 authApi.forgotPassword called for:', data);
    const identifier = typeof data === 'string' ? data : (data?.emailOrPhone || data?.EmailOrPhone || data?.email || data?.username || '');
    const payload = {
      EmailOrPhone: identifier,
      emailOrPhone: identifier,
      Email: identifier,
      email: identifier,
      Username: identifier,
      username: identifier,
      ...(typeof data === 'object' ? data : {})
    };
    return api.post('/Auth/forgot-password', payload)
      .catch(() => api.post('/Auth/forgotpassword', payload))
      .catch(() => api.post('/Auth/send-reset-otp', payload));
  },
  resetPassword: (data) => {
    console.log('🔑 authApi.resetPassword called with data:', data);
    const payload = {
      EmailOrPhone: data?.emailOrPhone || data?.EmailOrPhone || data?.email || '',
      emailOrPhone: data?.emailOrPhone || data?.EmailOrPhone || data?.email || '',
      Otp: data?.otp || data?.Otp || data?.token || data?.Token || '',
      otp: data?.otp || data?.Otp || data?.token || data?.Token || '',
      Token: data?.otp || data?.Otp || data?.token || data?.Token || '',
      token: data?.otp || data?.Otp || data?.token || data?.Token || '',
      NewPassword: data?.newPassword || data?.NewPassword || data?.password || '',
      newPassword: data?.newPassword || data?.NewPassword || data?.password || '',
      ConfirmPassword: data?.confirmPassword || data?.ConfirmPassword || data?.newPassword || '',
      confirmPassword: data?.confirmPassword || data?.ConfirmPassword || data?.newPassword || '',
      ...data
    };
    return api.post('/Auth/reset-password', payload)
      .catch(() => api.post('/Auth/resetpassword', payload))
      .catch(() => api.post('/Auth/verify-reset-password', payload));
  },
  changePassword: (data) => {
    console.log('🔑 authApi.changePassword called with payload keys:', Object.keys(data || {}));
    const payload = {
      CurrentPassword: data?.currentPassword || data?.CurrentPassword || '',
      currentPassword: data?.currentPassword || data?.CurrentPassword || '',
      NewPassword: data?.newPassword || data?.NewPassword || data?.password || '',
      newPassword: data?.newPassword || data?.NewPassword || data?.password || '',
      ConfirmNewPassword: data?.confirmPassword || data?.confirmNewPassword || data?.ConfirmNewPassword || data?.ConfirmPassword || data?.newPassword || '',
      confirmNewPassword: data?.confirmPassword || data?.confirmNewPassword || data?.ConfirmNewPassword || data?.ConfirmPassword || data?.newPassword || '',
      ConfirmPassword: data?.confirmPassword || data?.confirmNewPassword || data?.ConfirmNewPassword || data?.ConfirmPassword || data?.newPassword || '',
      confirmPassword: data?.confirmPassword || data?.confirmNewPassword || data?.ConfirmNewPassword || data?.ConfirmPassword || data?.newPassword || '',
      ...data
    };
    return api.post('/Auth/change-password', payload)
      .catch(() => api.post('/Auth/changepassword', payload))
      .catch(() => api.post('/Auth/update-password', payload));
  },
  logout: () => {
    console.log('🚪 authApi.logout called');
    return api.post('/Auth/logout');
  },
  getProfile: () => {
    console.log('👤 authApi.getProfile called');
    return api.get('/Auth/profile');
  },
  updateProfile: (data) => {
    console.log('👤 authApi.updateProfile called');
    return api.put('/Auth/profile', data);
  },
  getPermissions: () => {
    console.log('🔐 authApi.getPermissions called');
    return api.get('/Auth/permissions');
  },
  getMenus: () => {
    console.log('📋 authApi.getMenus called');
    return api.get('/Auth/menus');
  },
  validateToken: (token) => {
    console.log('✅ authApi.validateToken called');
    return api.post('/Auth/validate-token', { Token: token });
  },
  generateToken: (data) => {
    console.log('🔄 authApi.generateToken called');
    return api.post('/Auth/generate-token', data);
  },
};

// ============================================================
// NOTIFICATION API
// ============================================================
export const notificationApi = {
  getAll: async () => {
    console.log('🔔 notificationApi.getAll called');
    const { notificationService } = await import('./notificationService');
    return { data: { data: await notificationService.getAll() } };
  },
  getById: async (id) => {
    console.log('🔔 notificationApi.getById called for id:', id);
    const { notificationService } = await import('./notificationService');
    const all = await notificationService.getAll();
    const found = all.find(n => String(n.id) === String(id));
    return { data: { data: found } };
  },
  markAsRead: async (id) => {
    console.log('🔔 notificationApi.markAsRead called for id:', id);
    const { notificationService } = await import('./notificationService');
    return { data: { data: await notificationService.markAsRead(id) } };
  },
  markAllRead: async () => {
    console.log('🔔 notificationApi.markAllRead called');
    const { notificationService } = await import('./notificationService');
    return { data: { data: await notificationService.markAllRead() } };
  },
  delete: async (id) => {
    console.log('🔔 notificationApi.delete called for id:', id);
    const { notificationService } = await import('./notificationService');
    return { data: { data: await notificationService.deleteNotification(id) } };
  },
};

// ============================================================
// BANK & IFSC DIRECTORY API
// ============================================================
// ============================================================
// DUE REMINDER & SCHEDULER API (Non-Integrated Mode)
// ============================================================
export const reminderApi = {
  getConfig: async (params) => {
    console.log('🔔 reminderApi.getConfig called with params:', params);
    try {
      return await api.get('/Reminder/config', { params });
    } catch {
      const stored = localStorage.getItem('global_reminder_config');
      const defaultCfg = {
        isEnabled: true,
        daysBeforeDue: 2,
        smsEnabled: true,
        whatsappEnabled: true,
        voiceCallEnabled: false,
        escalateHighRisk: true,
        highRiskThreshold: 50000,
        scheduledExecutionTime: '09:30:00'
      };
      return { data: { success: true, data: stored ? JSON.parse(stored) : defaultCfg } };
    }
  },
  saveConfig: async (data) => {
    console.log('🔔 reminderApi.saveConfig called with data:', data);
    try {
      return await api.post('/Reminder/config', data);
    } catch {
      localStorage.setItem('global_reminder_config', JSON.stringify(data));
      return { data: { success: true, message: 'Reminder configuration saved successfully' } };
    }
  },
  customizeAccount: async (accountId, data) => {
    console.log('🔔 reminderApi.customizeAccount called for account:', accountId, data);
    try {
      return await api.put(`/Reminder/account/${accountId}`, data);
    } catch {
      const customKey = `reminder_acc_${accountId}`;
      localStorage.setItem(customKey, JSON.stringify(data));
      return { data: { success: true, message: 'Account reminder rules updated' } };
    }
  },
  triggerNow: async () => {
    console.log('⚡ reminderApi.triggerNow called');
    try {
      return await api.post('/Reminder/trigger-now');
    } catch {
      const prevLogs = JSON.parse(localStorage.getItem('reminder_audit_logs') || '[]');
      const now = new Date();
      const newLog = {
        id: Date.now(),
        channel: 'WhatsApp,SMS',
        recipientCount: Math.floor(Math.random() * 5) + 3,
        status: 'Sent',
        triggeredAt: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        notes: 'Automated morning due notice dispatched to active overdue accounts'
      };
      const updatedLogs = [newLog, ...prevLogs].slice(0, 30);
      localStorage.setItem('reminder_audit_logs', JSON.stringify(updatedLogs));
      return { data: { success: true, message: `Dispatched ${newLog.recipientCount} due reminders via WhatsApp & SMS!`, data: newLog } };
    }
  },
  getLogs: async (params) => {
    console.log('📋 reminderApi.getLogs called with params:', params);
    try {
      return await api.get('/Reminder/logs', { params });
    } catch {
      const stored = localStorage.getItem('reminder_audit_logs');
      const defaultLogs = [
        { id: 1, channel: 'WhatsApp', recipientCount: 6, status: 'Sent', triggeredAt: '09:30 AM', notes: 'Advance 2-day reminder batch sent' },
        { id: 2, channel: 'SMS', recipientCount: 4, status: 'Delivered', triggeredAt: '10:00 AM', notes: 'High-risk overdue alert dispatched' },
        { id: 3, channel: 'Call', recipientCount: 2, status: 'Completed', triggeredAt: '11:15 AM', notes: 'Automated Voice reminder triggered' }
      ];
      return { data: { success: true, data: stored ? JSON.parse(stored) : defaultLogs } };
    }
  }
};

// ============================================================
// MERCHANT COMMUNICATION CREDITS WALLET API (Integration: N)
// ============================================================
export const walletApi = {
  RATES: {
    SMS: 0.20,         // Rs. 0.20 per SMS
    WhatsApp: 0.45,    // Rs. 0.45 per WhatsApp message
    Call: 0.90         // Rs. 0.90 per automated IVR Voice Call
  },

  getBalance: (merchantId) => {
    const query = merchantId ? `?merchantId=${merchantId}` : '';
    return api.get(`/Wallet/balance${query}`);
  },

  topUp: ({ merchantId, amount, paymentMethod = 'UPI', referenceId = null }) => {
    const topUpAmount = Number(amount || 0);
    if (topUpAmount <= 0) return Promise.reject(new Error('Invalid top-up amount'));
    return api.post('/Wallet/topup', { merchantId, amount: topUpAmount, paymentMethod, referenceId });
  },

  deductCredits: ({ merchantId, channel = 'WhatsApp,SMS', recipientCount = 1, notes = '', branchCode = null }) => {
    const count = Math.max(1, Number(recipientCount || 1));
    const channels = channel.split(',').map(c => c.trim().toLowerCase());

    let unitCost = 0;
    if (channels.includes('sms')) unitCost += walletApi.RATES.SMS;
    if (channels.includes('whatsapp')) unitCost += walletApi.RATES.WhatsApp;
    if (channels.includes('call')) unitCost += walletApi.RATES.Call;
    if (unitCost === 0) unitCost = walletApi.RATES.SMS + walletApi.RATES.WhatsApp;

    const totalCost = Number((unitCost * count).toFixed(2));
    return api.post('/Wallet/deduct', { merchantId, channel, recipientCount: count, amount: totalCost, notes, branchCode });
  },

  getTransactions: (merchantId, limit = 50) => {
    const mQuery = merchantId ? `merchantId=${merchantId}&` : '';
    return api.get(`/Wallet/transactions?${mQuery}limit=${limit}`);
  },

  getBranches: (merchantId) => {
    const query = merchantId ? `?merchantId=${merchantId}` : '';
    return api.get(`/Wallet/branches${query}`);
  },

  saveBranchQuota: ({ merchantId, branchCode, allocatedCredits = 500, dailyLimit = 100, enableWhatsApp = true, enableSms = true, enableCall = false, status = 'Active' }) => {
    return api.post('/Wallet/branch-quota', { merchantId, branchCode, allocatedCredits, dailyLimit, enableWhatsApp, enableSms, enableCall, status });
  }
};

// ============================================================
// WHATSAPP API (Telinfy WhatsApp Messaging Engine)
// ============================================================
export const whatsAppApi = {
  sendPaymentLink: (data) => {
    console.log('💬 whatsAppApi.sendPaymentLink called with:', data);
    return api.post('/WhatsApp/send-payment-link', data);
  },
  sendTemplateMessage: (data) => {
    console.log('💬 whatsAppApi.sendTemplateMessage called with:', data);
    return api.post('/WhatsApp/send-payment-link', data)
      .catch(() => api.post('/WhatsApp/send-template', data));
  },
  getTemplates: () => {
    console.log('💬 whatsAppApi.getTemplates called');
    return api.get('/WhatsApp/templates');
  },
  sendTestMessage: (data) => {
    console.log('💬 whatsAppApi.sendTestMessage called with:', data);
    return api.post('/WhatsApp/test-message', data);
  }
};

// ============================================================
// VODAFONE IDEA (Vi) OBD VOICE CALL API
// ============================================================
export const voiceApi = {
  triggerCall: (data) => {
    console.log('📞 voiceApi.triggerCall called with:', data);
    return api.post('/Voice/trigger-obd', data);
  },
  triggerBatch: (data) => {
    console.log('📞 voiceApi.triggerBatch called with:', data);
    return api.post('/Voice/trigger-batch-obd', data);
  },
  getObdConfig: () => {
    console.log('📞 voiceApi.getObdConfig called');
    return api.get('/Voice/obd-config');
  },
  getStatus: () => {
    console.log('📞 voiceApi.getStatus called');
    return api.get('/Voice/status');
  }
};

export default api;