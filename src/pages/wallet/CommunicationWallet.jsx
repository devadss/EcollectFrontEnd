import React, { useState, useEffect, useCallback, useMemo } from 'react';
import DashboardLayout from '../../components/layouts/DashboardLayout';
import { walletApi } from '../../services/api';
import Swal from 'sweetalert2';
import './CommunicationWallet.css';

const CommunicationWallet = () => {
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch {
      return {};
    }
  }, []);
  const merchantId = useMemo(() => {
    const raw = user?.merchantId || user?.merchant_id || localStorage.getItem('merchantId');
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }, [user]);

  const roleNorm = String(user?.role || localStorage.getItem('role') || '').toLowerCase();
  const canManageQuotas = roleNorm.includes('merchant') || roleNorm.includes('admin') || roleNorm.includes('software');

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [wallet, setWallet] = useState({
    balance: 0,
    lowBalanceThreshold: 100,
    totalRecharged: 0,
    totalSpent: 0,
    lastRechargedAt: null,
    rates: walletApi.RATES
  });
  const [transactions, setTransactions] = useState([]);
  const [branches, setBranches] = useState([]);

  const [typeFilter, setTypeFilter] = useState('ALL');
  const [channelFilter, setChannelFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Top-up modal state
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('1000');
  const [topUpMethod, setTopUpMethod] = useState('UPI');
  const [submittingTopUp, setSubmittingTopUp] = useState(false);

  // Branch quota modal state
  const [editingBranch, setEditingBranch] = useState(null);
  const [savingQuota, setSavingQuota] = useState(false);

  const loadWalletData = useCallback(async () => {
    if (!merchantId) {
      setApiError('Merchant ID not found for the logged-in user.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setApiError(null);
    try {
      const [balRes, txRes, brRes] = await Promise.all([
        walletApi.getBalance(merchantId),
        walletApi.getTransactions(merchantId, 100),
        walletApi.getBranches(merchantId)
      ]);

      const balData = balRes?.data?.data || balRes?.data || {};
      setWallet({
        balance: Number(balData.balance ?? 0),
        lowBalanceThreshold: Number(balData.lowBalanceThreshold ?? 100),
        totalRecharged: Number(balData.totalRecharged ?? 0),
        totalSpent: Number(balData.totalSpent ?? 0),
        lastRechargedAt: balData.lastRechargedAt || null,
        rates: balData.rates || walletApi.RATES
      });

      const txList = txRes?.data?.data || txRes?.data || [];
      setTransactions(Array.isArray(txList) ? txList : []);

      const brList = brRes?.data?.data || brRes?.data || [];
      setBranches(Array.isArray(brList) ? brList : []);
    } catch (err) {
      console.error('Failed to load communication wallet data:', err);
      setApiError(err?.response?.data?.message || err?.message || 'Unable to load wallet data from backend.');
    } finally {
      setLoading(false);
    }
  }, [merchantId]);

  useEffect(() => {
    loadWalletData();
  }, [loadWalletData]);

  const rates = wallet.rates || walletApi.RATES;
  const smsRate = Number(rates.SMS ?? rates.sms ?? 0.20);
  const waRate = Number(rates.WhatsApp ?? rates.whatsapp ?? 0.45);
  const callRate = Number(rates.Call ?? rates.call ?? 0.90);

  const smsRemaining = smsRate > 0 ? Math.floor(wallet.balance / smsRate) : 0;
  const waRemaining = waRate > 0 ? Math.floor(wallet.balance / waRate) : 0;
  const callRemaining = callRate > 0 ? Math.floor(wallet.balance / callRate) : 0;

  const isLowBalance = wallet.balance <= wallet.lowBalanceThreshold;

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const txType = String(tx.type || '').toUpperCase();
      const txChan = String(tx.channel || '').toLowerCase();
      if (typeFilter !== 'ALL' && txType !== typeFilter) return false;
      if (channelFilter !== 'ALL' && !txChan.includes(channelFilter.toLowerCase())) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${tx.referenceId || ''} ${tx.notes || ''} ${tx.channel || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, typeFilter, channelFilter, searchQuery]);

  const handleTopUp = async (e) => {
    e.preventDefault();
    const amt = Number(topUpAmount);
    if (!amt || amt <= 0) {
      Swal.fire('Invalid Amount', 'Please enter a valid recharge amount greater than 0.', 'warning');
      return;
    }
    setSubmittingTopUp(true);
    try {
      await walletApi.topUp({ merchantId, amount: amt, paymentMethod: topUpMethod });
      setTopUpOpen(false);
      await loadWalletData();
      Swal.fire('Credits Added', `₹${amt.toLocaleString('en-IN')} added to your communication wallet.`, 'success');
    } catch (err) {
      Swal.fire('Top-up Failed', err?.response?.data?.message || err.message || 'Unable to recharge wallet.', 'error');
    } finally {
      setSubmittingTopUp(false);
    }
  };

  const handleSaveBranchQuota = async (e) => {
    e.preventDefault();
    if (!editingBranch) return;
    setSavingQuota(true);
    try {
      await walletApi.saveBranchQuota({
        merchantId,
        branchCode: editingBranch.branchCode,
        allocatedCredits: Number(editingBranch.allocatedCredits || 0),
        dailyLimit: Number(editingBranch.dailyLimit || 0),
        enableWhatsApp: Boolean(editingBranch.enableWhatsApp),
        enableSms: Boolean(editingBranch.enableSms),
        enableCall: Boolean(editingBranch.enableCall),
        status: editingBranch.status || 'Active'
      });
      setEditingBranch(null);
      await loadWalletData();
      Swal.fire('Quota Updated', 'Branch communication limits saved successfully.', 'success');
    } catch (err) {
      Swal.fire('Update Failed', err?.response?.data?.message || err.message || 'Unable to update branch quota.', 'error');
    } finally {
      setSavingQuota(false);
    }
  };

  return (
    <DashboardLayout pageTitle="Communication Wallet & Limits">
      <div className="wallet-page">
        <div className="wallet-header">
          <div>
            <div className="wallet-badge">Standalone Model · Reminder Credits</div>
            <h1 className="wallet-title">Communication Wallet &amp; Credit Limits</h1>
            <p className="wallet-subtitle">
              Track available SMS, WhatsApp, and AI Voice Call credits, branch daily limits, and full usage history.
            </p>
          </div>
          <div className="wallet-actions">
            <button type="button" className="wallet-btn-secondary" onClick={loadWalletData} disabled={loading}>
              {loading ? 'Refreshing...' : '↻ Refresh'}
            </button>
            {canManageQuotas && (
              <button type="button" className="wallet-btn-primary" onClick={() => setTopUpOpen(true)}>
                + Add Credits
              </button>
            )}
          </div>
        </div>

        {apiError && (
          <div style={{ padding: '14px 18px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.35)', color: '#fca5a5', fontSize: '13px' }}>
            ⚠️ {apiError}
          </div>
        )}

        {/* Summary KPI Cards */}
        <div className="wallet-kpi-grid">
          <div className="wallet-kpi-card is-highlight">
            <span className="wallet-kpi-label">Available Wallet Balance</span>
            <div className="wallet-kpi-value" style={{ color: isLowBalance ? '#f59e0b' : '#38bdf8' }}>
              ₹{wallet.balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <span className="wallet-kpi-meta">
              {isLowBalance
                ? `Low balance alert (threshold: ₹${wallet.lowBalanceThreshold})`
                : `Healthy balance (alert below ₹${wallet.lowBalanceThreshold})`}
            </span>
          </div>

          <div className="wallet-kpi-card">
            <span className="wallet-kpi-label">Total Credits Allocated</span>
            <div className="wallet-kpi-value" style={{ color: '#34d399' }}>
              ₹{wallet.totalRecharged.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <span className="wallet-kpi-meta">
              {wallet.lastRechargedAt
                ? `Last top-up: ${new Date(wallet.lastRechargedAt).toLocaleDateString('en-IN')}`
                : 'Initial credit allocation'}
            </span>
          </div>

          <div className="wallet-kpi-card">
            <span className="wallet-kpi-label">Total Credits Consumed</span>
            <div className="wallet-kpi-value">
              ₹{wallet.totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <span className="wallet-kpi-meta">Across SMS, WhatsApp &amp; Voice reminders</span>
          </div>
        </div>

        {/* Per-Channel Remaining Limits */}
        <div className="wallet-channel-grid">
          <div className="wallet-channel-card">
            <div className="channel-top">
              <div className="channel-title">📩 SMS Credits Limit</div>
              <span className="channel-rate">₹{smsRate.toFixed(2)} / SMS</span>
            </div>
            <div className="channel-capacity">{smsRemaining.toLocaleString('en-IN')} SMS</div>
            <span className="wallet-kpi-meta">Estimated SMS dispatches remaining at current balance</span>
          </div>

          <div className="wallet-channel-card">
            <div className="channel-top">
              <div className="channel-title">💬 WhatsApp Credits Limit</div>
              <span className="channel-rate">₹{waRate.toFixed(2)} / Msg</span>
            </div>
            <div className="channel-capacity">{waRemaining.toLocaleString('en-IN')} Messages</div>
            <span className="wallet-kpi-meta">Estimated Telinfy WhatsApp notices remaining</span>
          </div>

          <div className="wallet-channel-card">
            <div className="channel-top">
              <div className="channel-title">📞 Voice Call Credits Limit</div>
              <span className="channel-rate">₹{callRate.toFixed(2)} / Call</span>
            </div>
            <div className="channel-capacity">{callRemaining.toLocaleString('en-IN')} Calls</div>
            <span className="wallet-kpi-meta">Estimated Vi CPaaS OBD voice reminders remaining</span>
          </div>
        </div>

        {/* Branch Quotas & Channel Limits */}
        <div className="wallet-section-card">
          <div className="wallet-section-head">
            <h3>🏢 Branch Credit Limits &amp; Channel Permissions</h3>
            <span className="wallet-kpi-meta">{branches.length} branches configured</span>
          </div>
          <div className="wallet-table-wrap">
            <table className="wallet-table">
              <thead>
                <tr>
                  <th>Branch</th>
                  <th>Allocated</th>
                  <th>Used</th>
                  <th>Daily Limit</th>
                  <th>Enabled Channels</th>
                  <th>Status</th>
                  {canManageQuotas && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {branches.length === 0 ? (
                  <tr>
                    <td colSpan={canManageQuotas ? 7 : 6} style={{ textAlign: 'center', color: '#94a3b8' }}>
                      No branch quota records found.
                    </td>
                  </tr>
                ) : (
                  branches.map((b) => {
                    const alloc = Number(b.allocatedCredits || 0);
                    const used = Number(b.usedCredits || 0);
                    const pct = alloc > 0 ? Math.min(100, Math.round((used / alloc) * 100)) : 0;
                    return (
                      <tr key={b.branchCode || b.id}>
                        <td>
                          <strong>{b.branchName || `Branch ${b.branchCode}`}</strong>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Code: {b.branchCode}</div>
                        </td>
                        <td>₹{alloc.toLocaleString('en-IN')}</td>
                        <td>
                          <div>₹{used.toLocaleString('en-IN')} ({pct}%)</div>
                          <div className="quota-bar">
                            <div className="quota-bar-fill" style={{ width: `${pct}%` }} />
                          </div>
                        </td>
                        <td>₹{Number(b.dailyLimit || 0).toLocaleString('en-IN')} / day</td>
                        <td>
                          {b.enableSms && <span className="badge-pill">SMS</span>}
                          {b.enableWhatsApp && <span className="badge-pill">WhatsApp</span>}
                          {b.enableCall && <span className="badge-pill">Voice Call</span>}
                        </td>
                        <td>
                          <span className="badge-topup">{b.status || 'Active'}</span>
                        </td>
                        {canManageQuotas && (
                          <td>
                            <button
                              type="button"
                              className="wallet-btn-secondary"
                              style={{ padding: '5px 10px', fontSize: '11.5px' }}
                              onClick={() => setEditingBranch({ ...b })}
                            >
                              Edit Limit
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Credits & Usage History Ledger */}
        <div className="wallet-section-card">
          <div className="wallet-section-head">
            <h3>📜 Credit Allocation &amp; Reminder Usage History</h3>
            <div className="wallet-filters">
              <input
                type="text"
                className="wallet-input"
                placeholder="Search ref ID or notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select className="wallet-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="ALL">All Types</option>
                <option value="TOPUP">Credits Added (Top-up)</option>
                <option value="DEDUCTION">Usage (Deduction)</option>
              </select>
              <select className="wallet-select" value={channelFilter} onChange={(e) => setChannelFilter(e.target.value)}>
                <option value="ALL">All Channels</option>
                <option value="SMS">SMS</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Call">Voice Call</option>
              </select>
            </div>
          </div>

          <div className="wallet-table-wrap">
            <table className="wallet-table">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Reference</th>
                  <th>Type</th>
                  <th>Channel</th>
                  <th>Recipients</th>
                  <th>Amount</th>
                  <th>Closing Balance</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', color: '#94a3b8' }}>
                      No wallet transactions match the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((tx) => {
                    const isTopUp = String(tx.type || '').toUpperCase() === 'TOPUP';
                    return (
                      <tr key={tx.id || tx.referenceId}>
                        <td style={{ whiteSpace: 'nowrap', fontSize: '12px' }}>
                          {tx.createdAt ? new Date(tx.createdAt).toLocaleString('en-IN') : '—'}
                        </td>
                        <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{tx.referenceId || '—'}</td>
                        <td>
                          <span className={isTopUp ? 'badge-topup' : 'badge-deduct'}>
                            {isTopUp ? 'CREDIT' : 'USAGE'}
                          </span>
                        </td>
                        <td>{tx.channel || '—'}</td>
                        <td>{tx.recipientCount ? `${tx.recipientCount} accts` : '—'}</td>
                        <td style={{ fontWeight: 700, color: isTopUp ? '#34d399' : '#fbbf24' }}>
                          {isTopUp ? '+' : '-'}₹{Number(tx.amount || 0).toFixed(2)}
                        </td>
                        <td style={{ fontWeight: 600 }}>₹{Number(tx.closingBalance ?? 0).toFixed(2)}</td>
                        <td style={{ fontSize: '12px', color: '#94a3b8' }}>{tx.notes || '—'}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Credits Modal */}
      {topUpOpen && (
        <div className="wallet-modal-backdrop" role="dialog">
          <form className="wallet-modal" onSubmit={handleTopUp}>
            <h4>💳 Add Communication Credits</h4>
            <div className="wallet-form-group">
              <label>Recharge Amount (INR)</label>
              <input
                type="number"
                min="10"
                step="10"
                className="wallet-input"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                required
              />
            </div>
            <div className="wallet-form-group">
              <label>Payment / Allocation Mode</label>
              <select className="wallet-select" value={topUpMethod} onChange={(e) => setTopUpMethod(e.target.value)}>
                <option value="UPI">UPI</option>
                <option value="NEFT">NEFT / Bank Transfer</option>
                <option value="ADMIN_ALLOCATION">Admin Credit Allocation</option>
              </select>
            </div>
            <div className="wallet-modal-actions">
              <button type="button" className="wallet-btn-secondary" onClick={() => setTopUpOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="wallet-btn-primary" disabled={submittingTopUp}>
                {submittingTopUp ? 'Processing...' : 'Confirm Top-up'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Branch Quota Modal */}
      {editingBranch && (
        <div className="wallet-modal-backdrop" role="dialog">
          <form className="wallet-modal" onSubmit={handleSaveBranchQuota}>
            <h4>🏢 Edit Limits — {editingBranch.branchName || editingBranch.branchCode}</h4>
            <div className="wallet-form-group">
              <label>Allocated Credits (₹)</label>
              <input
                type="number"
                min="0"
                className="wallet-input"
                value={editingBranch.allocatedCredits}
                onChange={(e) => setEditingBranch({ ...editingBranch, allocatedCredits: e.target.value })}
                required
              />
            </div>
            <div className="wallet-form-group">
              <label>Daily Spending Limit (₹)</label>
              <input
                type="number"
                min="0"
                className="wallet-input"
                value={editingBranch.dailyLimit}
                onChange={(e) => setEditingBranch({ ...editingBranch, dailyLimit: e.target.value })}
                required
              />
            </div>
            <div className="wallet-form-group" style={{ flexDirection: 'row', gap: '16px', flexWrap: 'wrap' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc' }}>
                <input
                  type="checkbox"
                  checked={Boolean(editingBranch.enableSms)}
                  onChange={(e) => setEditingBranch({ ...editingBranch, enableSms: e.target.checked })}
                />
                SMS
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc' }}>
                <input
                  type="checkbox"
                  checked={Boolean(editingBranch.enableWhatsApp)}
                  onChange={(e) => setEditingBranch({ ...editingBranch, enableWhatsApp: e.target.checked })}
                />
                WhatsApp
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc' }}>
                <input
                  type="checkbox"
                  checked={Boolean(editingBranch.enableCall)}
                  onChange={(e) => setEditingBranch({ ...editingBranch, enableCall: e.target.checked })}
                />
                Voice Call
              </label>
            </div>
            <div className="wallet-modal-actions">
              <button type="button" className="wallet-btn-secondary" onClick={() => setEditingBranch(null)}>
                Cancel
              </button>
              <button type="submit" className="wallet-btn-primary" disabled={savingQuota}>
                {savingQuota ? 'Saving...' : 'Save Limits'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
};

export default CommunicationWallet;

