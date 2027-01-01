import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

import DashboardLayout from '../../components/layouts/DashboardLayout'; 
import LoadingAnimation from '../../components/common/LoadingAnimation';
import { transactionApi, merchantApi, commissionApi, branchApi, agentApi } from '../../services/api';  
import { useMerchantContext } from '../../context/MerchantContext';
import { useDialog } from '../../context/DialogContext';
import { resolveTransactionStatus } from '../../utils/transactionUtils';
import './Commission.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

// High-Precision SVG Icons for Visual Excellence
const CommIcons = {
  Coins: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="8" r="6" />
      <path d="M18.09 10.37A6 6 0 1 1 10.34 18" />
      <path d="M7 6h1v4" />
      <path d="m16.71 13.88.7.71-2.82 2.82" />
    </svg>
  ),
  Percent: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="5" x2="5" y2="19" />
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
    </svg>
  ),
  Check: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Clock: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Trending: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  Download: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  Search: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Calendar: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Sparkles: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3z"/>
    </svg>
  ),
  Eye: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  Copy: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  ),
  CheckMark: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  ArrowUp: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="18 15 12 9 6 15" />
    </svg>
  ),
  Close: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Print: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 6 2 18 2 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </svg>
  ),
  Filter: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  ),
  Refresh: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
    </svg>
  )
};

// Robust Merchant Rate Extractor supporting all backend DTO/DB property variations
export const extractMerchantRates = (m) => {
  if (!m) {
    return {
      pgVendorPercentage: 0.15,
      platformPercentage: 0.50,
      settlementPercentage: 0.65
    };
  }

  // PG Vendor Rate candidates
  const rawPg = m.pgVendorPercentage ?? m.PgVendorPercentage ?? m.pg_vendor_percentage ?? 
                m.vendorPercentage ?? m.VendorPercentage ?? m.vendor_percentage ??
                m.pgVendorRate ?? m.PgVendorRate ?? m.pgPercentage ?? m.PgPercentage ?? 
                m.pgRate ?? m.PgRate ?? m.gatewayPercentage ?? m.GatewayPercentage ?? 
                m.pgFeePercentage ?? m.vendorRate ?? m.VendorRate ?? m.pgCut ?? m.pg_fee_rate;

  // Platform Margin Rate candidates
  const rawPlat = m.platformPercentage ?? m.PlatformPercentage ?? m.platform_percentage ?? 
                  m.platformCommission ?? m.PlatformCommission ?? m.platform_commission ??
                  m.platformRate ?? m.PlatformRate ?? m.ourPercentage ?? m.OurPercentage ?? 
                  m.commissionPercentage ?? m.CommissionPercentage ?? m.commission_percentage ?? 
                  m.marginPercentage ?? m.MarginPercentage ?? m.platformMargin ?? m.PlatformMargin ??
                  m.ourMargin ?? m.OurMargin ?? m.ourCommission;

  // Settlement / Total TDR Rate candidates
  const rawSet = m.settlementPercentage ?? m.SettlementPercentage ?? m.settlement_percentage ?? 
                 m.tdrPercentage ?? m.TdrPercentage ?? m.tdr_percentage ?? 
                 m.tdrRate ?? m.TdrRate ?? m.totalTdr ?? m.TotalTdr ?? 
                 m.settlementRate ?? m.SettlementRate ?? m.mdrPercentage ?? m.mdrRate;

  let pgVendorPercentage = 0.15;
  if (rawPg !== undefined && rawPg !== null && rawPg !== '') {
    const parsed = Number(rawPg);
    if (!isNaN(parsed) && parsed >= 0) pgVendorPercentage = parsed;
  }

  let platformPercentage = 0.50;
  if (rawPlat !== undefined && rawPlat !== null && rawPlat !== '') {
    const parsed = Number(rawPlat);
    if (!isNaN(parsed) && parsed >= 0) platformPercentage = parsed;
  }

  let settlementPercentage = Number((pgVendorPercentage + platformPercentage).toFixed(2));
  if (rawSet !== undefined && rawSet !== null && rawSet !== '') {
    const parsed = Number(rawSet);
    if (!isNaN(parsed) && parsed >= 0) settlementPercentage = parsed;
  }

  return {
    pgVendorPercentage,
    platformPercentage,
    settlementPercentage
  };
};

const Commission = () => {
  const { showWarning } = useDialog();
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [merchants, setMerchants] = useState([]);
  const [selectedCommission, setSelectedCommission] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Global Merchant Scope from MerchantContext
  const { 
    selectedMerchantId, 
    setSelectedMerchantId 
  } = useMerchantContext();

  // Filter States
  const [branches, setBranches] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selectedBranchId, setSelectedBranchId] = useState('ALL');
  const [selectedAgentId, setSelectedAgentId] = useState('ALL');
  const [selectedPaymentMode, setSelectedPaymentMode] = useState('ALL'); // 'ALL' | 'UPI' | 'CASH'
  const [statusTab, setStatusTab] = useState('ALL'); // 'ALL' | 'PAID' | 'PENDING' | 'FAILED'
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('ALL'); // 'ALL' | 'TODAY' | 'LAST_7_DAYS' | 'LAST_30_DAYS' | 'CUSTOM'
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const formatLocalYMD = (d) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };

  // Load Real Backend Data
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const txParams = { pageSize: 5000, PageSize: 5000, page: 1, Page: 1 };

      const hasMerchant =
        selectedMerchantId &&
        selectedMerchantId !== 'ALL' &&
        selectedMerchantId !== 'undefined' &&
        selectedMerchantId !== 'null';
      if (hasMerchant) {
        txParams.merchantId = selectedMerchantId;
        txParams.MerchantId = selectedMerchantId;
      }

      const now = new Date();
      if (dateFilter === 'TODAY') {
        const fromD = new Date(now);
        fromD.setDate(fromD.getDate() - 1);
        const toD = new Date(now);
        toD.setDate(toD.getDate() + 1);
        txParams.DateFrom = formatLocalYMD(fromD);
        txParams.DateTo = formatLocalYMD(toD);
      } else if (dateFilter === 'LAST_7_DAYS') {
        const fromD = new Date(now);
        fromD.setDate(fromD.getDate() - 8);
        const toD = new Date(now);
        toD.setDate(toD.getDate() + 1);
        txParams.DateFrom = formatLocalYMD(fromD);
        txParams.DateTo = formatLocalYMD(toD);
      } else if (dateFilter === 'LAST_30_DAYS') {
        const fromD = new Date(now);
        fromD.setDate(fromD.getDate() - 31);
        const toD = new Date(now);
        toD.setDate(toD.getDate() + 1);
        txParams.DateFrom = formatLocalYMD(fromD);
        txParams.DateTo = formatLocalYMD(toD);
      } else if (dateFilter === 'CUSTOM') {
        if (customStartDate) {
          const fromD = new Date(customStartDate);
          fromD.setDate(fromD.getDate() - 1);
          txParams.DateFrom = formatLocalYMD(fromD);
        }
        if (customEndDate) {
          const toD = new Date(customEndDate);
          toD.setDate(toD.getDate() + 1);
          txParams.DateTo = formatLocalYMD(toD);
        }
      }

      const branchQuery = hasMerchant ? { merchantId: selectedMerchantId } : {};
      const agentQuery = hasMerchant ? { merchantId: selectedMerchantId } : {};

      const [txRes, merchRes, configRes, commRes, branchRes, agentRes] = await Promise.allSettled([
        transactionApi.getHistory(txParams),
        merchantApi.getAll(),
        merchantApi.getAllMerchantConfig ? merchantApi.getAllMerchantConfig() : Promise.resolve(null),
        commissionApi.getAll ? commissionApi.getAll() : Promise.resolve(null),
        branchApi.getAll ? branchApi.getAll(branchQuery) : Promise.resolve(null),
        agentApi.getAll ? agentApi.getAll(agentQuery) : Promise.resolve(null)
      ]);

      let rawTxList = [];
      if (txRes.status === 'fulfilled') {
        const d = txRes.value?.data?.data || txRes.value?.data?.items || txRes.value?.data?.result || txRes.value?.data;
        if (Array.isArray(d)) rawTxList = d;

        // Fetch remaining pages if 5000 limit reached
        let pageNum = 2;
        let lastBatchLen = rawTxList.length;
        while (lastBatchLen >= 5000 && pageNum <= 10) {
          const nextRes = await transactionApi.getHistory({ ...txParams, page: pageNum, Page: pageNum });
          const nextData = nextRes?.data?.data || nextRes?.data?.items || nextRes?.data?.result || nextRes?.data;
          if (!Array.isArray(nextData) || nextData.length === 0) break;
          rawTxList = rawTxList.concat(nextData);
          lastBatchLen = nextData.length;
          pageNum++;
        }
      }

      if (rawTxList.length === 0 && hasMerchant && transactionApi.getByMerchant) {
        const mTxRes = await transactionApi.getByMerchant(selectedMerchantId).catch(() => null);
        const mTxList = mTxRes?.data?.data || mTxRes?.data?.items || mTxRes?.data?.result || mTxRes?.data || [];
        if (Array.isArray(mTxList) && mTxList.length > 0) {
          rawTxList = mTxList;
        }
      }

      if (branchRes?.status === 'fulfilled' && branchRes.value) {
        const bList = branchRes.value?.data?.data || branchRes.value?.data?.items || branchRes.value?.data || [];
        if (Array.isArray(bList)) setBranches(bList);
      }
      if (agentRes?.status === 'fulfilled' && agentRes.value) {
        const aList = agentRes.value?.data?.data || agentRes.value?.data?.items || agentRes.value?.data || [];
        if (Array.isArray(aList)) setAgents(aList);
      }

      let rawMerchants = [];
      if (merchRes.status === 'fulfilled') {
        const m = merchRes.value?.data?.data || merchRes.value?.data;
        if (Array.isArray(m)) rawMerchants = m;
      }

      let rawConfigs = [];
      if (configRes?.status === 'fulfilled' && configRes.value) {
        const c = configRes.value?.data?.data || configRes.value?.data;
        if (Array.isArray(c)) rawConfigs = c;
      }

      let rawDirectCommissions = [];
      if (commRes?.status === 'fulfilled' && commRes.value) {
        const c = commRes.value?.data?.data || commRes.value?.data;
        if (Array.isArray(c)) rawDirectCommissions = c;
      }

      let txListToMap = rawTxList.length > 0 ? rawTxList : rawDirectCommissions;

      // Merge config parameters into merchants if needed
      const configMap = {};
      rawConfigs.forEach(cfg => {
        const mKey = String(cfg.merchantId || cfg.merchant_id || cfg.id || '');
        if (mKey) configMap[mKey] = cfg;
      });

      const enrichedMerchants = rawMerchants.map(m => {
        const cfg = configMap[String(m.id || m.merchantId || '')] || {};
        const rates = extractMerchantRates({ ...cfg, ...m });
        return {
          ...m,
          ...rates,
          merchantName: m.merchantName || m.companyLegalName || m.merchantTradeName || m.name || cfg.merchantName || `Merchant #${m.id}`
        };
      });

      setMerchants(enrichedMerchants);

      // Create a comprehensive merchant rate lookup map indexed by all IDs and Names
      const merchantRateMap = {};
      enrichedMerchants.forEach(m => {
        const rates = {
          name: m.merchantName,
          pgVendorPercentage: m.pgVendorPercentage,
          platformPercentage: m.platformPercentage,
          settlementPercentage: m.settlementPercentage,
          id: m.id,
          merchantId: m.merchantId
        };
        if (m.id != null) merchantRateMap[String(m.id)] = rates;
        if (m.merchantId != null) merchantRateMap[String(m.merchantId)] = rates;
        if (m.MerchantId != null) merchantRateMap[String(m.MerchantId)] = rates;
        if (m.merchantTradeName) merchantRateMap[m.merchantTradeName.toLowerCase().trim()] = rates;
        if (m.merchantName) merchantRateMap[m.merchantName.toLowerCase().trim()] = rates;
        if (m.companyLegalName) merchantRateMap[m.companyLegalName.toLowerCase().trim()] = rates;
      });

      // Map Transactions into Commission & Settlement Vouchers
      const mapped = txListToMap.map((t, idx) => {
        const rawMid = String(t.merchantId ?? t.MerchantId ?? t.merchant_id ?? t.mid ?? '');
        const rawMname = String(t.merchantName || t.merchant_name || t.merchant || '').toLowerCase().trim();
        const merchInfo = merchantRateMap[rawMid] || merchantRateMap[rawMname] || {
          name: t.merchantName || t.merchant_name || (rawMid ? `Merchant #${rawMid}` : 'Standard Partner'),
          pgVendorPercentage: 0.15,
          platformPercentage: 0.50,
          settlementPercentage: 0.65
        };

        const modeStr = String(t.paymentMode || t.mode || t.payment_mode || '').trim().toUpperCase();
        const chanStr = String(t.paymentChannel || t.payment_channel || '').trim().toUpperCase();
        const isCashOrTransfer = modeStr === 'CASH' || chanStr === 'CASH' || modeStr === 'TRANSFER' || chanStr === 'TRANSFER';
        const isUpi = !isCashOrTransfer && (
          modeStr.includes('UPI') ||
          chanStr.includes('UPI') ||
          modeStr.includes('QR') ||
          chanStr.includes('QR') ||
          ['RDCL', 'RD', 'LOAN', 'SB', 'DD', 'FD'].includes(modeStr) ||
          (!modeStr && !chanStr)
        );
        const grossAmount = Number(t.amount || t.gross_transaction_amount || t.sale_amount || t.amountNum || 0);

        // Extract rates from transaction if provided directly by backend, else use merchant rates
        const rawTxPg = t.pgVendorPercentage ?? t.PgVendorPercentage ?? t.pgRate ?? t.vendorRate ?? t.pg_vendor_percentage ?? t.vendorPercentage;
        const rawTxPlat = t.platformPercentage ?? t.PlatformPercentage ?? t.platformRate ?? t.commissionPercentage ?? t.platformCommissionRate;
        const rawTxTdr = t.totalTdrRate ?? t.tdrRate ?? t.settlementPercentage ?? t.tdrPercentage;

        let vendorRate = isUpi ? merchInfo.pgVendorPercentage : 0;
        if (rawTxPg !== undefined && rawTxPg !== null && rawTxPg !== '' && isUpi) {
          const p = Number(rawTxPg);
          if (!isNaN(p)) vendorRate = p;
        }

        let platformRate = isUpi ? merchInfo.platformPercentage : 0;
        if (rawTxPlat !== undefined && rawTxPlat !== null && rawTxPlat !== '' && isUpi) {
          const p = Number(rawTxPlat);
          if (!isNaN(p)) platformRate = p;
        }

        let totalTdrRate = isUpi ? Number((vendorRate + platformRate).toFixed(2)) : 0;
        if (rawTxTdr !== undefined && rawTxTdr !== null && rawTxTdr !== '' && isUpi) {
          const p = Number(rawTxTdr);
          if (!isNaN(p)) totalTdrRate = p;
        }

        // Fees: If backend already provided pre-calculated fee/commission, prioritize exact DB values
        const rawVendorFee = t.vendorFee ?? t.vendor_fee ?? t.pgFee ?? t.pg_fee ?? t.pgVendorFee ?? t.gatewayFee ?? t.pg_charges ?? t.pgCharges;
        const rawPlatformCommission = t.platformCommission ?? t.platform_commission ?? t.commission ?? t.commissionAmount ?? t.platformFee ?? t.ourCommission ?? t.margin;
        const rawTdrDeducted = t.totalTdrDeducted ?? t.tdrDeducted ?? t.tdrAmount ?? t.tdr_amount ?? t.fee ?? t.charges ?? t.totalTdr ?? t.tdr;
        const rawNetSettlement = t.netSettlement ?? t.netAmount ?? t.net_amount ?? t.payoutAmount ?? t.payout_amount ?? t.amount_reimbursed ?? t.settled_amount;

        const vendorFee = (isUpi && rawVendorFee !== undefined && rawVendorFee !== null && !isNaN(Number(rawVendorFee)))
          ? Number(Number(rawVendorFee).toFixed(2))
          : Number(((grossAmount * vendorRate) / 100).toFixed(2));

        const platformCommission = (isUpi && rawPlatformCommission !== undefined && rawPlatformCommission !== null && !isNaN(Number(rawPlatformCommission)))
          ? Number(Number(rawPlatformCommission).toFixed(2))
          : Number(((grossAmount * platformRate) / 100).toFixed(2));

        const totalTdrDeducted = (isUpi && rawTdrDeducted !== undefined && rawTdrDeducted !== null && !isNaN(Number(rawTdrDeducted)))
          ? Number(Number(rawTdrDeducted).toFixed(2))
          : Number((vendorFee + platformCommission).toFixed(2));

        const netSettlement = (rawNetSettlement !== undefined && rawNetSettlement !== null && !isNaN(Number(rawNetSettlement)))
          ? Number(Number(rawNetSettlement).toFixed(2))
          : Number((grossAmount - totalTdrDeducted).toFixed(2));

        const resolvedSt = resolveTransactionStatus(t);
        let statusNorm = 'Pending';
        if (resolvedSt === 'SUCCESS') statusNorm = 'Paid';
        else if (resolvedSt === 'CANCELLED') statusNorm = 'Cancelled';
        else if (resolvedSt === 'FAILED') statusNorm = 'Failed';
        else if (resolvedSt === 'PENDING') statusNorm = 'Pending';

        const rawDate = t.createdAt || t.transactionDate || t.date || t.transDate || new Date().toISOString();
        const dateObj = new Date(rawDate);

        return {
          id: t.id || t.transactionId || t.transaction_id || `TX-${1000 + idx}`,
          orderId: t.orderId || t.order_id || t.externalOrderId || `ORD-${t.id || idx}`,
          utr: t.bankReference || t.bank_reference || t.utrNumber || t.rRN || t.utr || 'N/A',
          merchantId: rawMid,
          merchantName: merchInfo.name,
          branchId: String(t.branchId ?? t.BranchId ?? t.branch_id ?? ''),
          branchName: t.branchName || t.branch_name || '',
          agentId: String(t.agentId ?? t.AgentId ?? t.agent_id ?? ''),
          agentName: t.agentName || t.agent || 'Direct Branch',
          agentCode: t.agentCode || '',
          customer: t.customerName || t.customer_name || t.customer || 'Standard Customer',
          paymentMode: isUpi ? 'UPI' : (modeStr === 'TRANSFER' || chanStr === 'TRANSFER' ? 'TRANSFER' : 'CASH'),
          isUpi,
          grossAmount,
          vendorRate,
          platformRate,
          totalTdrRate,
          vendorFee,
          platformCommission,
          totalTdrDeducted,
          netSettlement,
          status: statusNorm,
          dateObj,
          dateStr: rawDate,
          payoutRef: t.bankReference || t.bank_reference || `CMS-${10000 + idx}`
        };
      });

      setTransactions(mapped);
    } catch (error) {
      console.error('Error loading commissions ledger:', error);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, [selectedMerchantId, dateFilter, customStartDate, customEndDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Reset page to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedMerchantId, selectedBranchId, selectedAgentId, selectedPaymentMode, statusTab, searchQuery, dateFilter, customStartDate, customEndDate]);

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Comprehensive Filtering Logic
  const filteredCommissions = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const isGlobal = !selectedMerchantId || selectedMerchantId === 'ALL' || selectedMerchantId === 'undefined' || selectedMerchantId === 'null';
    const selId = String(selectedMerchantId);
    const selMerch = !isGlobal ? merchants.find(m => String(m.id) === selId || String(m.merchantId) === selId || String(m.MerchantId) === selId) : null;
    const selName = selMerch ? (selMerch.merchantName || selMerch.merchantTradeName || selMerch.companyLegalName || '').toLowerCase().trim() : '';

    return transactions.filter(c => {
      // 1. Merchant Scope Filter
      if (!isGlobal) {
        const mIdMatches = c.merchantId && (
          String(c.merchantId) === selId ||
          (selMerch && (String(c.merchantId) === String(selMerch.id) || String(c.merchantId) === String(selMerch.merchantId)))
        );
        const mNameMatches = selName && c.merchantName && c.merchantName.toLowerCase().trim() === selName;

        if (!mIdMatches && !mNameMatches) {
          return false;
        }
      }

      // 1b. Branch & Agent Filter
      if (selectedBranchId && selectedBranchId !== 'ALL') {
        if (String(c.branchId) !== String(selectedBranchId)) return false;
      }
      if (selectedAgentId && selectedAgentId !== 'ALL') {
        if (String(c.agentId) !== String(selectedAgentId)) return false;
      }

      // 2. Payment Rail Filter
      if (selectedPaymentMode === 'UPI' && !c.isUpi) return false;
      if (selectedPaymentMode === 'CASH' && c.isUpi) return false;

      // 3. Status Tab Filter
      if (statusTab === 'PAID' && c.status !== 'Paid') return false;
      if (statusTab === 'PENDING' && c.status !== 'Pending') return false;
      if (statusTab === 'FAILED' && c.status !== 'Failed' && c.status !== 'Cancelled') return false;

      // 4. Search Filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches = 
          String(c.id).toLowerCase().includes(q) ||
          String(c.orderId).toLowerCase().includes(q) ||
          String(c.utr).toLowerCase().includes(q) ||
          String(c.merchantName).toLowerCase().includes(q) ||
          String(c.agentName).toLowerCase().includes(q) ||
          String(c.customer).toLowerCase().includes(q);
        if (!matches) return false;
      }

      // 5. Date Filter
      if (dateFilter === 'TODAY') {
        if (c.dateObj < startOfToday) return false;
      } else if (dateFilter === 'LAST_7_DAYS') {
        const sevenDaysAgo = new Date(startOfToday);
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
        if (c.dateObj < sevenDaysAgo) return false;
      } else if (dateFilter === 'LAST_30_DAYS') {
        const thirtyDaysAgo = new Date(startOfToday);
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
        if (c.dateObj < thirtyDaysAgo) return false;
      } else if (dateFilter === 'CUSTOM') {
        if (customStartDate) {
          const [y, m, d] = customStartDate.split('-').map(Number);
          const s = new Date(y, m - 1, d, 0, 0, 0, 0);
          if (c.dateObj < s) return false;
        }
        if (customEndDate) {
          const [y, m, d] = customEndDate.split('-').map(Number);
          const e = new Date(y, m - 1, d, 23, 59, 59, 999);
          if (c.dateObj > e) return false;
        }
      }

      return true;
    });
  }, [transactions, selectedMerchantId, selectedBranchId, selectedAgentId, merchants, selectedPaymentMode, statusTab, searchQuery, dateFilter, customStartDate, customEndDate]);

  // Aggregate KPI Metrics (only Paid/Success transactions count toward settled revenue & commission)
  const stats = useMemo(() => {
    let totalGrossVolume = 0;
    let totalUpiGrossVolume = 0;
    let totalPlatformCommission = 0;
    let totalPgVendorFee = 0;
    let totalTdrDeducted = 0;
    let totalNetSettlement = 0;
    let upiCount = 0;
    let cashCount = 0;

    filteredCommissions.forEach(c => {
      const countsTowardSettlement = statusTab === 'PAID' || statusTab === 'ALL' ? c.status === 'Paid' : true;
      if (countsTowardSettlement) {
        totalGrossVolume += c.grossAmount;
        if (c.isUpi) {
          totalUpiGrossVolume += c.grossAmount;
          totalPlatformCommission += c.platformCommission;
          totalPgVendorFee += c.vendorFee;
          totalTdrDeducted += c.totalTdrDeducted;
          totalNetSettlement += c.netSettlement;
        } else {
          totalNetSettlement += c.grossAmount;
        }
      }
      if (c.isUpi) upiCount++;
      else cashCount++;
    });

    const totalRecords = filteredCommissions.length;

    // Find active merchant profile rates if specific merchant selected
    const activeMerchant = (selectedMerchantId && selectedMerchantId !== 'ALL' && selectedMerchantId !== 'undefined' && selectedMerchantId !== 'null')
      ? merchants.find(m => String(m.id) === String(selectedMerchantId) || String(m.merchantId) === String(selectedMerchantId))
      : null;

    const defaultPlat = activeMerchant ? activeMerchant.platformPercentage.toFixed(2) : '0.50';
    const defaultVendor = activeMerchant ? activeMerchant.pgVendorPercentage.toFixed(2) : '0.15';
    const defaultTdr = activeMerchant ? activeMerchant.settlementPercentage.toFixed(2) : '0.65';
    
    // Effective Dynamic Percentages based on live backend data or merchant's configured rate
    const effectivePlatformRate = totalUpiGrossVolume > 0 
      ? ((totalPlatformCommission / totalUpiGrossVolume) * 100).toFixed(2)
      : defaultPlat;

    const effectiveVendorRate = totalUpiGrossVolume > 0 
      ? ((totalPgVendorFee / totalUpiGrossVolume) * 100).toFixed(2)
      : defaultVendor;

    const effectiveTdrRate = totalUpiGrossVolume > 0 
      ? ((totalTdrDeducted / totalUpiGrossVolume) * 100).toFixed(2)
      : defaultTdr;

    const effectiveNetRate = (100 - Number(effectiveTdrRate)).toFixed(2);

    return {
      totalGrossVolume,
      totalUpiGrossVolume,
      totalPlatformCommission,
      totalPgVendorFee,
      totalTdrDeducted,
      totalNetSettlement,
      totalRecords,
      upiCount,
      cashCount,
      effectivePlatformRate,
      effectiveVendorRate,
      effectiveTdrRate,
      effectiveNetRate,
      activeMerchant
    };
  }, [filteredCommissions, selectedMerchantId, merchants, statusTab]);

  // Merchant-Wise Commission Summary (for Admin & clear reporting)
  const merchantSummary = useMemo(() => {
    const map = {};
    filteredCommissions.forEach(c => {
      if (statusTab === 'ALL' && c.status !== 'Paid') return;
      const key = c.merchantId ? `id_${c.merchantId}` : `name_${c.merchantName}`;
      if (!map[key]) {
        map[key] = {
          merchantId: c.merchantId,
          merchantName: c.merchantName || 'Standard Partner',
          txCount: 0,
          upiCount: 0,
          grossUpi: 0,
          grossTotal: 0,
          vendorFee: 0,
          platformCommission: 0,
          totalTdr: 0,
          netSettlement: 0
        };
      }
      const row = map[key];
      row.txCount += 1;
      row.grossTotal += c.grossAmount;
      if (c.isUpi) {
        row.upiCount += 1;
        row.grossUpi += c.grossAmount;
        row.vendorFee += c.vendorFee;
        row.platformCommission += c.platformCommission;
        row.totalTdr += c.totalTdrDeducted;
        row.netSettlement += c.netSettlement;
      } else {
        row.netSettlement += c.grossAmount;
      }
    });

    return Object.values(map)
      .map(r => ({
        ...r,
        vendorRate: r.grossUpi > 0 ? ((r.vendorFee / r.grossUpi) * 100).toFixed(2) : '0.00',
        platformRate: r.grossUpi > 0 ? ((r.platformCommission / r.grossUpi) * 100).toFixed(2) : '0.00',
        tdrRate: r.grossUpi > 0 ? ((r.totalTdr / r.grossUpi) * 100).toFixed(2) : '0.00'
      }))
      .sort((a, b) => b.grossTotal - a.grossTotal);
  }, [filteredCommissions, statusTab]);

  // Dynamic Chart Series (By Merchant when viewing All, or By Date when filtered to a Merchant)
  const chartSeries = useMemo(() => {
    const isGlobal = !selectedMerchantId || selectedMerchantId === 'ALL' || selectedMerchantId === 'undefined' || selectedMerchantId === 'null';
    if (isGlobal && merchantSummary.length > 0) {
      const top = merchantSummary.slice(0, 8);
      return {
        title: 'Merchant-Wise Commission Comparison',
        subtitle: 'Actual Platform Commission vs PG Vendor Fee by Merchant',
        labels: top.map(m => (m.merchantName.length > 18 ? m.merchantName.slice(0, 16) + '…' : m.merchantName)),
        platformData: top.map(m => Number(m.platformCommission.toFixed(2))),
        vendorData: top.map(m => Number(m.vendorFee.toFixed(2)))
      };
    }

    // Group by date for single merchant or empty state
    const byDate = {};
    filteredCommissions.forEach(c => {
      if (statusTab === 'ALL' && c.status !== 'Paid') return;
      if (!c.isUpi) return;
      const key = c.dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      if (!byDate[key]) byDate[key] = { sortTs: new Date(c.dateObj.getFullYear(), c.dateObj.getMonth(), c.dateObj.getDate()).getTime(), plat: 0, vendor: 0 };
      byDate[key].plat += c.platformCommission;
      byDate[key].vendor += c.vendorFee;
    });
    const sorted = Object.entries(byDate).sort((a, b) => a[1].sortTs - b[1].sortTs).slice(-14);
    return {
      title: 'Daily Commission Trajectory',
      subtitle: 'Actual Platform Commission vs PG Vendor Fee per Day',
      labels: sorted.length ? sorted.map(([k]) => k) : ['No Data'],
      platformData: sorted.length ? sorted.map(([, v]) => Number(v.plat.toFixed(2))) : [0],
      vendorData: sorted.length ? sorted.map(([, v]) => Number(v.vendor.toFixed(2))) : [0]
    };
  }, [selectedMerchantId, merchantSummary, filteredCommissions, statusTab]);

  // Pagination Slicing
  const totalPages = Math.ceil(filteredCommissions.length / pageSize) || 1;
  const paginatedCommissions = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize;
    return filteredCommissions.slice(startIdx, startIdx + pageSize);
  }, [filteredCommissions, currentPage, pageSize]);

  // CSV Export Handler (includes Merchant-Wise Summary + Detailed Ledger + Totals)
  const exportCommissionLedger = () => {
    if (!filteredCommissions.length) {
      showWarning('No commission records available to export for current criteria.', 'Export Notice');
      return;
    }

    const activeMerchLabel = stats.activeMerchant
      ? (stats.activeMerchant.merchantName || stats.activeMerchant.name)
      : 'All Partner Merchants';

    const reportMeta = [
      ['eCollect Commission & Settlement Report'],
      ['Merchant Scope', `"${activeMerchLabel}"`],
      ['Date Filter', `"${dateFilter === 'CUSTOM' ? `${customStartDate || '-'} to ${customEndDate || '-'}` : dateFilter}"`],
      ['Payment Mode', `"${selectedPaymentMode}"`],
      ['Status Filter', `"${statusTab}"`],
      ['Generated On', `"${new Date().toLocaleString('en-IN')}"`],
      []
    ];

    const summaryHeaders = [
      'Merchant Name',
      'Total Txns',
      'UPI Txns',
      'Gross UPI Amount (INR)',
      'PG Vendor Rate (%)',
      'PG Vendor Fee (INR)',
      'Platform Commission Rate (%)',
      'Platform Commission (INR)',
      'Total TDR Rate (%)',
      'Total TDR (INR)',
      'Net Settlement (INR)'
    ];

    const summaryRows = merchantSummary.map(m => [
      `"${m.merchantName}"`,
      m.txCount,
      m.upiCount,
      m.grossUpi.toFixed(2),
      m.vendorRate,
      m.vendorFee.toFixed(2),
      m.platformRate,
      m.platformCommission.toFixed(2),
      m.tdrRate,
      m.totalTdr.toFixed(2),
      m.netSettlement.toFixed(2)
    ]);

    const summaryTotalRow = [
      '"TOTAL"',
      stats.totalRecords,
      stats.upiCount,
      stats.totalUpiGrossVolume.toFixed(2),
      stats.effectiveVendorRate,
      stats.totalPgVendorFee.toFixed(2),
      stats.effectivePlatformRate,
      stats.totalPlatformCommission.toFixed(2),
      stats.effectiveTdrRate,
      stats.totalTdrDeducted.toFixed(2),
      stats.totalNetSettlement.toFixed(2)
    ];

    const headers = [
      'Txn ID',
      'Order ID',
      'Bank UTR',
      'Merchant Partner',
      'Customer',
      'Payment Mode',
      'Gross Amount (INR)',
      'PG Vendor Rate (%)',
      'PG Vendor Fee (INR)',
      'Platform Commission Rate (%)',
      'Platform Commission (INR)',
      'Total TDR Rate (%)',
      'Total TDR Deducted (INR)',
      'Net Settled Amount (INR)',
      'Status',
      'Transaction Date'
    ];

    const rows = filteredCommissions.map(c => [
      `"${c.id}"`,
      `"${c.orderId}"`,
      `"${c.utr}"`,
      `"${c.merchantName}"`,
      `"${c.customer}"`,
      `"${c.paymentMode}"`,
      c.grossAmount.toFixed(2),
      c.vendorRate.toFixed(2),
      c.vendorFee.toFixed(2),
      c.platformRate.toFixed(2),
      c.platformCommission.toFixed(2),
      c.totalTdrRate.toFixed(2),
      c.totalTdrDeducted.toFixed(2),
      c.netSettlement.toFixed(2),
      `"${c.status}"`,
      `"${c.dateObj.toLocaleString('en-IN')}"`
    ]);

    const csvLines = [
      ...reportMeta.map(r => r.join(',')),
      ['MERCHANT-WISE SUMMARY'].join(','),
      summaryHeaders.join(','),
      ...summaryRows.map(r => r.join(',')),
      summaryTotalRow.join(','),
      '',
      ['DETAILED TRANSACTION LEDGER'].join(','),
      headers.join(','),
      ...rows.map(e => e.join(','))
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + csvLines.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const safeMerch = activeMerchLabel.replace(/[^a-zA-Z0-9]+/g, '_');
    link.setAttribute('download', `Commission_Report_${safeMerch}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusClass = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'paid') return 'is-paid';
    if (s === 'pending') return 'is-pending';
    return 'is-failed';
  };

  const resetAllFilters = () => {
    setSelectedMerchantId('ALL');
    setSelectedBranchId('ALL');
    setSelectedAgentId('ALL');
    setSelectedPaymentMode('ALL');
    setStatusTab('ALL');
    setSearchQuery('');
    setDateFilter('ALL');
    setCustomStartDate('');
    setCustomEndDate('');
  };

  return (
    <DashboardLayout pageTitle="UPI Settlement & Commission Engine">
      {loading && <LoadingAnimation message="Compiling Commission & Settlement Telemetry..." />}
      
      <div className="comm-root-container">
        
        {/* Hero Header */}
        <div className="comm-hero-header">
          <div className="comm-hero-titles">
            <div className="comm-badge-tag">
              <span className="pulse-dot"></span>
              <CommIcons.Sparkles />
              <span>UPI Settlement & Margin Engine</span>
            </div>
            <h1 className="comm-page-title">
              Settlement <span className="gradient-text">Commissions</span>
            </h1>
            <p className="comm-page-subtitle">
              Real-time audit of UPI transaction TDR splits • PG Vendor Fees ({stats.effectiveVendorRate}%) • Our Platform Margin ({stats.effectivePlatformRate}%) • Net Merchant Payouts
            </p>
          </div>

          <div className="comm-header-actions">
            {/* Merchant Scope Selector */}
            <div className="comm-scope-selector-box">
              <span className="comm-filter-icon"><CommIcons.Filter /></span>
              <select 
                value={selectedMerchantId || 'ALL'}
                onChange={(e) => setSelectedMerchantId(e.target.value)}
                className="comm-scope-select"
              >
                <option value="ALL">All Merchants ({merchants.length})</option>
                {merchants.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.merchantName || m.name}
                  </option>
                ))}
              </select>
            </div>

            <button className="comm-export-btn" onClick={exportCommissionLedger}>
              <CommIcons.Download />
              <span>Export Report (CSV)</span>
            </button>

            <button className="comm-refresh-btn" onClick={loadData} title="Refresh Live Data">
              <CommIcons.Refresh />
            </button>
          </div>
        </div>

        {/* Active Merchant Rate Banner (when filtered by a specific merchant) */}
        {stats.activeMerchant && (
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '12px 18px',
            borderRadius: '14px',
            background: 'rgba(99, 102, 241, 0.1)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            fontSize: '13px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 700, color: '#a5b4fc' }}>Active Merchant Report:</span>
              <strong style={{ color: '#fff', fontSize: '14px' }}>{stats.activeMerchant.merchantName || stats.activeMerchant.name}</strong>
              <span style={{ color: '#94a3b8' }}>•</span>
              <span style={{ color: '#fbbf24' }}>PG Vendor Fee: <strong>{stats.activeMerchant.pgVendorPercentage?.toFixed(2) ?? stats.effectiveVendorRate}%</strong></span>
              <span style={{ color: '#94a3b8' }}>•</span>
              <span style={{ color: '#34d399' }}>Platform Commission: <strong>{stats.activeMerchant.platformPercentage?.toFixed(2) ?? stats.effectivePlatformRate}%</strong></span>
              <span style={{ color: '#94a3b8' }}>•</span>
              <span style={{ color: '#f87171' }}>Total TDR: <strong>{stats.activeMerchant.settlementPercentage?.toFixed(2) ?? stats.effectiveTdrRate}%</strong></span>
            </div>
            <button
              onClick={() => setSelectedMerchantId('ALL')}
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#e2e8f0',
                padding: '5px 12px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 600
              }}
            >
              View All Merchants
            </button>
          </div>
        )}

        {/* Executive KPI Stats Grid */}
        <div className="comm-kpi-grid">
          
          {/* Card 1: Gross UPI Volume */}
          <div className="comm-kpi-card" onClick={() => setSelectedPaymentMode('UPI')}>
            <div className="comm-kpi-glow" style={{ background: 'radial-gradient(circle, rgba(99, 102, 241, 0.25) 0%, transparent 70%)' }}></div>
            <div className="comm-kpi-header">
              <span className="comm-kpi-label">Gross UPI Processed</span>
              <div className="comm-kpi-icon is-indigo"><CommIcons.Coins /></div>
            </div>
            <div className="comm-kpi-value font-mono">₹{stats.totalUpiGrossVolume.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
            <div className="comm-kpi-footer">
              <span className="comm-trend-tag is-up"><CommIcons.ArrowUp /> {stats.upiCount} UPI Transactions</span>
            </div>
          </div>

          {/* Card 2: Our Platform Commission */}
          <div className="comm-kpi-card">
            <div className="comm-kpi-glow" style={{ background: 'radial-gradient(circle, rgba(16, 185, 129, 0.25) 0%, transparent 70%)' }}></div>
            <div className="comm-kpi-header">
              <span className="comm-kpi-label">Platform Margin (Profit)</span>
              <div className="comm-kpi-icon is-green"><CommIcons.Percent /></div>
            </div>
            <div className="comm-kpi-value font-mono text-green">₹{stats.totalPlatformCommission.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
            <div className="comm-kpi-footer">
              <span className="comm-trend-tag is-up"><CommIcons.ArrowUp /> {stats.effectivePlatformRate}% Platform Margin</span>
            </div>
          </div>

          {/* Card 3: PG Vendor Gateway Fee */}
          <div className="comm-kpi-card">
            <div className="comm-kpi-glow" style={{ background: 'radial-gradient(circle, rgba(245, 158, 11, 0.25) 0%, transparent 70%)' }}></div>
            <div className="comm-kpi-header">
              <span className="comm-kpi-label">PG Vendor Surcharge</span>
              <div className="comm-kpi-icon is-amber"><CommIcons.Clock /></div>
            </div>
            <div className="comm-kpi-value font-mono text-amber">₹{stats.totalPgVendorFee.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
            <div className="comm-kpi-footer">
              <span className="comm-trend-tag is-down"><CommIcons.ArrowUp /> {stats.effectiveVendorRate}% Vendor Cost</span>
            </div>
          </div>

          {/* Card 4: Net Merchant Settlement */}
          <div className="comm-kpi-card">
            <div className="comm-kpi-glow" style={{ background: 'radial-gradient(circle, rgba(6, 182, 212, 0.25) 0%, transparent 70%)' }}></div>
            <div className="comm-kpi-header">
              <span className="comm-kpi-label">Net Merchant Payout</span>
              <div className="comm-kpi-icon is-cyan"><CommIcons.Trending /></div>
            </div>
            <div className="comm-kpi-value font-mono">₹{stats.totalNetSettlement.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
            <div className="comm-kpi-footer">
              <span className="comm-trend-tag is-up"><CommIcons.ArrowUp /> Net Bank Credited ({stats.effectiveNetRate}%)</span>
            </div>
          </div>

        </div>

        {/* Charts Row: Revenue Breakdown Trajectory (8 cols) & Share Doughnut (4 cols) */}
        <div className="comm-charts-grid-row">
          
          <div className="comm-chart-card is-col-8">
            <div className="chart-header-zone">
              <div>
                <h3 className="chart-title">{chartSeries.title}</h3>
                <span className="chart-subtitle">{chartSeries.subtitle}</span>
              </div>
              <span className="velocity-metric-badge font-mono">Live Data</span>
            </div>
            <div className="chart-canvas-box">
              <Bar
                data={{
                  labels: chartSeries.labels,
                  datasets: [
                    {
                      label: 'Platform Commission (₹)',
                      data: chartSeries.platformData,
                      backgroundColor: 'rgba(16, 185, 129, 0.85)',
                      hoverBackgroundColor: '#10b981',
                      borderRadius: 6,
                    },
                    {
                      label: 'PG Vendor Fee (₹)',
                      data: chartSeries.vendorData,
                      backgroundColor: 'rgba(245, 158, 11, 0.85)',
                      hoverBackgroundColor: '#f59e0b',
                      borderRadius: 6,
                    }
                  ]
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top',
                      labels: { color: '#94a3b8', font: { size: 11, weight: '700' } }
                    },
                    tooltip: {
                      backgroundColor: 'rgba(9, 13, 22, 0.95)',
                      titleColor: '#ffffff',
                      bodyColor: 'rgba(255,255,255,0.8)',
                      padding: 12,
                      cornerRadius: 10,
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: { color: '#64748b', font: { size: 11, weight: '600' } },
                      grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false }
                    },
                    x: {
                      ticks: { color: '#64748b', font: { size: 11, weight: '600' } },
                      grid: { display: false }
                    }
                  }
                }}
              />
            </div>
          </div>

          <div className="comm-chart-card is-col-4">
            <div className="chart-header-zone">
              <div>
                <h3 className="chart-title">UPI Volume Settlement Split</h3>
                <span className="chart-subtitle">Actual distribution of filtered UPI volume</span>
              </div>
            </div>
            <div className="chart-canvas-box doughnut-wrap">
              <Doughnut
                data={{
                  labels: [
                    `Net Merchant Share (${stats.effectiveNetRate}%)`, 
                    `Platform Commission (${stats.effectivePlatformRate}%)`, 
                    `PG Vendor Fee (${stats.effectiveVendorRate}%)`
                  ],
                  datasets: [{
                    data: (stats.totalNetSettlement + stats.totalPlatformCommission + stats.totalPgVendorFee) > 0
                      ? [
                          Number(stats.totalNetSettlement.toFixed(2)),
                          Number(stats.totalPlatformCommission.toFixed(2)),
                          Number(stats.totalPgVendorFee.toFixed(2))
                        ]
                      : [1, 0, 0],
                    backgroundColor: ['#6366f1', '#10b981', '#f59e0b'],
                    borderColor: 'var(--bgCard, #111827)',
                    borderWidth: 3,
                    hoverOffset: 8,
                  }]
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '74%',
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        color: '#94a3b8',
                        padding: 10,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        font: { size: 11, weight: '600' }
                      }
                    }
                  }
                }}
              />
              <div className="doughnut-center-info">
                <span className="center-bold font-mono">{stats.effectiveTdrRate}%</span>
                <span className="center-tag">Total TDR</span>
              </div>
            </div>
          </div>

        </div>

        {/* Merchant-Wise Commission Summary Report */}
        {merchantSummary.length > 0 && (
          <div className="comm-directory-card" style={{ marginBottom: '20px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              padding: '16px 20px',
              borderBottom: '1px solid rgba(255,255,255,0.07)'
            }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#f8fafc' }}>
                  Merchant-Wise Commission Summary
                </h3>
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Click any merchant row to filter the detailed ledger below ({statusTab === 'PAID' ? 'Settled / Success transactions' : `${statusTab} transactions`})
                </span>
              </div>
              <span className="velocity-metric-badge font-mono">
                {merchantSummary.length} {merchantSummary.length === 1 ? 'Merchant' : 'Merchants'}
              </span>
            </div>

            <div className="comm-table-viewport">
              <table className="comm-data-table">
                <thead>
                  <tr>
                    <th>Merchant Partner</th>
                    <th>UPI Txns</th>
                    <th>Gross UPI Amount</th>
                    <th>PG Vendor Fee</th>
                    <th>Platform Commission</th>
                    <th>Total TDR</th>
                    <th>Net Merchant Payout</th>
                  </tr>
                </thead>
                <tbody>
                  {merchantSummary.map((m) => {
                    const isSelected = selectedMerchantId && String(selectedMerchantId) === String(m.merchantId);
                    return (
                      <tr
                        key={m.merchantId || m.merchantName}
                        className="comm-table-row"
                        onClick={() => m.merchantId && setSelectedMerchantId(isSelected ? 'ALL' : String(m.merchantId))}
                        style={{
                          cursor: m.merchantId ? 'pointer' : 'default',
                          background: isSelected ? 'rgba(99, 102, 241, 0.14)' : undefined
                        }}
                      >
                        <td>
                          <span className="agent-name font-bold">{m.merchantName}</span>
                        </td>
                        <td className="font-mono">{m.upiCount}</td>
                        <td className="font-mono font-bold text-green">
                          ₹{m.grossUpi.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td>
                          <div className="fee-split-stack">
                            <span className="fee-amount font-mono text-amber font-bold">₹{m.vendorFee.toFixed(2)}</span>
                            <span className="fee-rate-sub font-mono text-muted">({m.vendorRate}%)</span>
                          </div>
                        </td>
                        <td>
                          <div className="fee-split-stack">
                            <span className="fee-amount font-mono text-green font-bold">₹{m.platformCommission.toFixed(2)}</span>
                            <span className="fee-rate-sub font-mono text-muted">({m.platformRate}%)</span>
                          </div>
                        </td>
                        <td>
                          <div className="fee-split-stack">
                            <span className="fee-amount font-mono text-red font-bold">-₹{m.totalTdr.toFixed(2)}</span>
                            <span className="fee-rate-sub font-mono text-muted">({m.tdrRate}%)</span>
                          </div>
                        </td>
                        <td className="font-mono font-bold" style={{ color: '#818cf8' }}>
                          ₹{m.netSettlement.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    );
                  })}
                  {merchantSummary.length > 1 && (
                    <tr style={{ background: 'rgba(15, 23, 42, 0.75)', borderTop: '2px solid rgba(99, 102, 241, 0.35)' }}>
                      <td className="font-bold" style={{ color: '#fff' }}>GRAND TOTAL</td>
                      <td className="font-mono font-bold">{stats.upiCount}</td>
                      <td className="font-mono font-bold text-green">
                        ₹{stats.totalUpiGrossVolume.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="font-mono font-bold text-amber">
                        ₹{stats.totalPgVendorFee.toLocaleString('en-IN', { minimumFractionDigits: 2 })} ({stats.effectiveVendorRate}%)
                      </td>
                      <td className="font-mono font-bold text-green">
                        ₹{stats.totalPlatformCommission.toLocaleString('en-IN', { minimumFractionDigits: 2 })} ({stats.effectivePlatformRate}%)
                      </td>
                      <td className="font-mono font-bold text-red">
                        -₹{stats.totalTdrDeducted.toLocaleString('en-IN', { minimumFractionDigits: 2 })} ({stats.effectiveTdrRate}%)
                      </td>
                      <td className="font-mono font-bold" style={{ color: '#818cf8' }}>
                        ₹{stats.totalNetSettlement.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Directory Ledger Card */}
        <div className="comm-directory-card">
          
          {/* Multi-Dimensional Filter Bar */}
          <div className="comm-filter-bar">
            
            {/* Payment Rail & Status Filter Switchers */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
              <div className="status-segmented-tabs">
                <button 
                  className={`tab-btn ${selectedPaymentMode === 'UPI' ? 'is-active' : ''}`}
                  onClick={() => setSelectedPaymentMode('UPI')}
                >
                  ⚡ UPI ({stats.upiCount})
                </button>
                <button 
                  className={`tab-btn ${selectedPaymentMode === 'ALL' ? 'is-active' : ''}`}
                  onClick={() => setSelectedPaymentMode('ALL')}
                >
                  All Modes
                </button>
                <button 
                  className={`tab-btn ${selectedPaymentMode === 'CASH' ? 'is-active' : ''}`}
                  onClick={() => setSelectedPaymentMode('CASH')}
                >
                  💵 Cash
                </button>
              </div>

              <div className="status-segmented-tabs">
                <button 
                  className={`tab-btn ${statusTab === 'PAID' ? 'is-active' : ''}`}
                  onClick={() => setStatusTab('PAID')}
                >
                  ✓ Success / Settled
                </button>
                <button 
                  className={`tab-btn ${statusTab === 'PENDING' ? 'is-active' : ''}`}
                  onClick={() => setStatusTab('PENDING')}
                >
                  ⏳ Pending
                </button>
                <button 
                  className={`tab-btn ${statusTab === 'FAILED' ? 'is-active' : ''}`}
                  onClick={() => setStatusTab('FAILED')}
                >
                  ✕ Failed
                </button>
                <button 
                  className={`tab-btn ${statusTab === 'ALL' ? 'is-active' : ''}`}
                  onClick={() => setStatusTab('ALL')}
                >
                  All Status
                </button>
              </div>
            </div>

            {/* Search, Merchant, Branch, Agent & Custom Date Filter Cluster */}
            <div className="comm-search-cluster">
              <select
                value={selectedMerchantId || 'ALL'}
                onChange={(e) => {
                  setSelectedMerchantId(e.target.value);
                  setSelectedBranchId('ALL');
                  setSelectedAgentId('ALL');
                }}
                className="comm-select-pill"
                title="Filter by Merchant"
              >
                <option value="ALL">🏢 All Merchants</option>
                {merchants.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.merchantName || m.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="comm-select-pill"
                title="Filter by Branch"
              >
                <option value="ALL">🏛️ All Branches</option>
                {branches.map(b => (
                  <option key={b.id || b.branchId} value={String(b.id || b.branchId)}>
                    {b.branchName || b.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedAgentId}
                onChange={(e) => setSelectedAgentId(e.target.value)}
                className="comm-select-pill"
                title="Filter by Agent"
              >
                <option value="ALL">👤 All Agents</option>
                {agents
                  .filter(a => selectedBranchId === 'ALL' || String(a.branchId || a.BranchId) === String(selectedBranchId))
                  .map(a => (
                    <option key={a.id || a.agentId} value={String(a.id || a.agentId)}>
                      {a.agentName || a.name} {a.agentCode ? `(${a.agentCode})` : ''}
                    </option>
                  ))}
              </select>

              <div className="comm-search-box">
                <span className="search-symbol"><CommIcons.Search /></span>
                <input
                  type="text"
                  placeholder="Search Txn ID, UTR, Merchant, Customer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="comm-search-field"
                />
                {searchQuery && (
                  <button className="clear-search-btn" onClick={() => setSearchQuery('')}>✕</button>
                )}
              </div>

              {/* Date Presets Dropdown */}
              <select 
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="comm-select-pill"
              >
                <option value="ALL">📅 All Time</option>
                <option value="TODAY">📅 Today</option>
                <option value="LAST_7_DAYS">📅 Last 7 Days</option>
                <option value="LAST_30_DAYS">📅 Last 30 Days</option>
                <option value="CUSTOM">📅 Custom Calendar Range</option>
              </select>

              {/* Custom Date Pickers */}
              {dateFilter === 'CUSTOM' && (
                <div className="comm-custom-calendar-wrap">
                  <div 
                    className="comm-date-picker-wrap"
                    onClick={(e) => {
                      const input = e.currentTarget.querySelector('input');
                      if (input && input.showPicker) input.showPicker();
                    }}
                  >
                    <span className="date-input-label">From:</span>
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="comm-date-input"
                    />
                  </div>

                  <div 
                    className="comm-date-picker-wrap"
                    onClick={(e) => {
                      const input = e.currentTarget.querySelector('input');
                      if (input && input.showPicker) input.showPicker();
                    }}
                  >
                    <span className="date-input-label">To:</span>
                    <input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="comm-date-input"
                    />
                  </div>
                </div>
              )}

              <button className="comm-reset-filter-btn" onClick={resetAllFilters} title="Reset All Filters">
                ✕ Clear
              </button>
            </div>

          </div>

          {/* Table Viewport */}
          <div className="comm-table-viewport">
            <table className="comm-data-table">
              <thead>
                <tr>
                  <th style={{ width: '45px' }}>#</th>
                  <th>Transaction / Order</th>
                  <th>Merchant Partner</th>
                  <th>Rail</th>
                  <th>Gross Amount</th>
                  <th>PG Vendor Fee</th>
                  <th>Platform Margin</th>
                  <th>Total TDR</th>
                  <th>Net Merchant Payout</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th style={{ textAlign: 'right' }}>Audit</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCommissions.length === 0 ? (
                  <tr>
                    <td colSpan="12" className="empty-comm-cell">
                      <div className="empty-comm-box">
                        <span className="empty-glyph">💰</span>
                        <h4>No Settlement Records Found</h4>
                        <p>No transactions match your active filters and date period.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedCommissions.map((c, index) => {
                    const statusClass = getStatusClass(c.status);
                    const isCopied = copiedId === c.id;
                    const serialNum = (currentPage - 1) * pageSize + index + 1;

                    return (
                      <tr key={c.id || index} className="comm-table-row">
                        <td className="row-index font-mono">{String(serialNum).padStart(2, '0')}</td>
                        
                        {/* Transaction ID & UTR */}
                        <td>
                          <div className="comm-id-stack">
                            <span className="voucher-id-badge font-mono">
                              #{c.id}
                              <button className="mini-copy-btn" onClick={() => handleCopy(c.id, c.id)} title="Copy Txn ID">
                                {isCopied ? <CommIcons.CheckMark /> : <CommIcons.Copy />}
                              </button>
                            </span>
                            <span className="comm-sub-utr font-mono text-muted">UTR: {c.utr}</span>
                          </div>
                        </td>

                        {/* Merchant */}
                        <td>
                          <div className="agent-cell-chip">
                            <span className="agent-name font-bold">{c.merchantName}</span>
                            <span className="agent-code font-mono text-muted">{c.customer}</span>
                          </div>
                        </td>

                        {/* Rail */}
                        <td>
                          {c.isUpi ? (
                            <span className="rail-badge is-upi font-mono font-bold">⚡ UPI</span>
                          ) : (
                            <span className="rail-badge is-cash font-mono font-bold">💵 CASH</span>
                          )}
                        </td>

                        {/* Gross Amount */}
                        <td>
                          <span className="amount-val-text font-mono font-bold text-green">
                            ₹{c.grossAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </span>
                        </td>

                        {/* PG Vendor Cut */}
                        <td>
                          {c.isUpi ? (
                            <div className="fee-split-stack">
                              <span className="fee-amount font-mono text-amber font-bold">₹{c.vendorFee.toFixed(2)}</span>
                              <span className="fee-rate-sub font-mono text-muted">({c.vendorRate}%)</span>
                            </div>
                          ) : (
                            <span className="fee-zero font-mono text-muted">₹0.00 (0%)</span>
                          )}
                        </td>

                        {/* Platform Margin */}
                        <td>
                          {c.isUpi ? (
                            <div className="fee-split-stack">
                              <span className="fee-amount font-mono text-green font-bold">₹{c.platformCommission.toFixed(2)}</span>
                              <span className="fee-rate-sub font-mono text-muted">({c.platformRate}%)</span>
                            </div>
                          ) : (
                            <span className="fee-zero font-mono text-muted">₹0.00 (0%)</span>
                          )}
                        </td>

                        {/* Total TDR */}
                        <td>
                          {c.isUpi ? (
                            <div className="fee-split-stack">
                              <span className="fee-amount font-mono text-red font-bold">-₹{c.totalTdrDeducted.toFixed(2)}</span>
                              <span className="fee-rate-sub font-mono text-muted">({c.totalTdrRate}%)</span>
                            </div>
                          ) : (
                            <span className="fee-zero font-mono text-muted">₹0.00 (0%)</span>
                          )}
                        </td>

                        {/* Net Settled Amount */}
                        <td>
                          <span className="amount-val-text font-mono font-bold" style={{ color: '#818cf8' }}>
                            ₹{c.netSettlement.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </span>
                        </td>

                        {/* Status */}
                        <td>
                          <span className={`comm-status-pill ${statusClass}`}>
                            <span className="status-dot"></span>
                            <span>{c.status}</span>
                          </span>
                        </td>

                        {/* Date */}
                        <td>
                          <span className="date-val-text font-mono text-muted">
                            {c.dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </span>
                        </td>

                        {/* Action */}
                        <td style={{ textAlign: 'right' }}>
                          <button 
                            className="comm-inspect-btn" 
                            onClick={() => setSelectedCommission(c)}
                            title="Inspect Commission & Settlement Breakdown"
                          >
                            <CommIcons.Eye />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Table Pagination Footer */}
          <div className="comm-table-footer">
            <div className="comm-pagination-info">
              Showing <strong>{filteredCommissions.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}</strong> to <strong>{Math.min(currentPage * pageSize, filteredCommissions.length)}</strong> of <strong>{filteredCommissions.length}</strong> vouchers
            </div>

            <div className="comm-pagination-controls">
              <div className="comm-page-size-picker">
                <span>Show</span>
                <select 
                  value={pageSize} 
                  onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                  className="comm-page-size-select"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                  <option value={250}>250</option>
                  <option value={500}>500</option>
                </select>
                <span>entries</span>
              </div>

              <div className="comm-page-buttons">
                <button 
                  className="comm-page-nav-btn" 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(1)}
                  title="First Page"
                >
                  «
                </button>
                <button 
                  className="comm-page-nav-btn" 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  title="Previous Page"
                >
                  ‹
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
                  .map((p, idx, arr) => (
                    <React.Fragment key={p}>
                      {idx > 0 && arr[idx - 1] !== p - 1 && <span className="comm-page-ellipsis">…</span>}
                      <button 
                        className={`comm-page-num-btn ${currentPage === p ? 'is-active' : ''}`}
                        onClick={() => setCurrentPage(p)}
                      >
                        {p}
                      </button>
                    </React.Fragment>
                  ))
                }

                <button 
                  className="comm-page-nav-btn" 
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  title="Next Page"
                >
                  ›
                </button>
                <button 
                  className="comm-page-nav-btn" 
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(totalPages)}
                  title="Last Page"
                >
                  »
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Modal: Commission & Settlement Audit Breakdown */}
        {selectedCommission && (
          <div className="comm-modal-backdrop" onClick={() => setSelectedCommission(null)}>
            <div className="comm-modal-card" onClick={(e) => e.stopPropagation()}>
              
              <div className="comm-modal-header">
                <div className="modal-title-row">
                  <div className="modal-avatar">
                    <CommIcons.Coins />
                  </div>
                  <div>
                    <h3 className="modal-title">Settlement Audit Breakdown</h3>
                    <span className="modal-code font-mono">#{selectedCommission.id} • {selectedCommission.paymentMode}</span>
                  </div>
                </div>
                <button className="modal-close-btn" onClick={() => setSelectedCommission(null)}>
                  <CommIcons.Close />
                </button>
              </div>

              <div className="comm-modal-body">
                
                {/* Gross Amount Hero */}
                <div className="modal-amount-hero">
                  <span className="hero-amount-label">Gross Collection Amount</span>
                  <div className="hero-amount-value font-mono">₹{selectedCommission.grossAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                  <span className={`modal-status-badge ${getStatusClass(selectedCommission.status)}`}>
                    <span className="status-dot"></span>
                    <span>{selectedCommission.status}</span>
                  </span>
                </div>

                {/* Mathematical TDR Split Breakdown Box */}
                <div style={{
                  background: 'rgba(15, 23, 42, 0.75)',
                  border: '1px solid rgba(99, 102, 241, 0.25)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <div style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>
                    TDR Mathematical Split ({selectedCommission.isUpi ? '⚡ UPI Transaction' : '💵 Cash Collection'})
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px' }}>
                    <span style={{ color: '#cbd5e1' }}>Gross Amount:</span>
                    <strong className="font-mono text-green">₹{selectedCommission.grossAmount.toFixed(2)}</strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px' }}>
                    <span style={{ color: '#f59e0b' }}>🔻 PG Vendor Fee ({selectedCommission.vendorRate}%):</span>
                    <strong className="font-mono text-amber">-₹{selectedCommission.vendorFee.toFixed(2)}</strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px' }}>
                    <span style={{ color: '#10b981' }}>🔻 Platform Commission Margin ({selectedCommission.platformRate}%):</span>
                    <strong className="font-mono text-green">-₹{selectedCommission.platformCommission.toFixed(2)}</strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', paddingTop: '4px' }}>
                    <span style={{ color: '#818cf8', fontWeight: '750' }}>💳 Net Merchant Settlement Payout:</span>
                    <strong className="font-mono" style={{ color: '#818cf8', fontSize: '15px' }}>₹{selectedCommission.netSettlement.toFixed(2)}</strong>
                  </div>
                </div>

                {/* Telemetry Information Grid */}
                <div className="modal-telemetry-grid">
                  <div className="telemetry-item">
                    <span className="item-label">Merchant Partner</span>
                    <span className="item-val font-bold">{selectedCommission.merchantName}</span>
                  </div>
                  <div className="telemetry-item">
                    <span className="item-label">Order Reference</span>
                    <span className="item-val font-mono">{selectedCommission.orderId}</span>
                  </div>
                  <div className="telemetry-item">
                    <span className="item-label">Bank UTR Reference</span>
                    <span className="item-val font-mono">{selectedCommission.utr}</span>
                  </div>
                  <div className="telemetry-item">
                    <span className="item-label">Payer / Customer</span>
                    <span className="item-val">{selectedCommission.customer}</span>
                  </div>
                  <div className="telemetry-item">
                    <span className="item-label">Transaction Date</span>
                    <span className="item-val font-mono text-muted">
                      {selectedCommission.dateObj.toLocaleString()}
                    </span>
                  </div>
                  <div className="telemetry-item">
                    <span className="item-label">Disbursement Reference</span>
                    <span className="item-val font-mono">{selectedCommission.payoutRef}</span>
                  </div>
                </div>

              </div>

              <div className="comm-modal-footer">
                <button className="modal-print-btn" onClick={() => window.print()}>
                  <CommIcons.Print />
                  <span>Print Voucher</span>
                </button>
                <button className="modal-dismiss-btn" onClick={() => setSelectedCommission(null)}>
                  Close
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default Commission;