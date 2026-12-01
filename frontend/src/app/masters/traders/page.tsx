// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppLayout } from '../../../components/layout/AppLayout';
import { Modal } from '../../../components/shared/Modal';
import { Badge } from '../../../components/shared/Badge';
import api from '../../../lib/api';
import { Trader } from '../../../types';
import { formatCurrency, formatDate } from '../../../lib/formatters';
import {
  Users2,
  Plus,
  Search,
  RefreshCw,
  Edit2,
  Trash2,
  Phone,
  Mail,
  AlertTriangle,
  HandCoins,
  ShieldAlert,
} from 'lucide-react';

export default function TradersPage() {
  const [traders, setTraders] = useState<Trader[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrader, setEditingTrader] = useState<Trader | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    gstTin: '',
    creditLimit: '50000',
  });

  const fetchTraders = async () => {
    try {
      setLoading(true);
      setError(null);
      const res: any = await api.get('/traders');
      setTraders(res || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load traders directory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTraders();
  }, []);

  const openCreateModal = () => {
    setEditingTrader(null);
    setFormData({
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      gstTin: '',
      creditLimit: '50000',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (t: Trader) => {
    setEditingTrader(t);
    setFormData({
      name: t.name,
      contactPerson: t.contactPerson || '',
      phone: t.phone || '',
      email: t.email || '',
      address: t.address || '',
      gstTin: t.gstTin || '',
      creditLimit: (t.creditLimit ?? 50000).toString(),
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.name.trim()) {
      setFormError('Trader business name is required.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        name: formData.name.trim(),
        contactPerson: formData.contactPerson.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        email: formData.email.trim() || undefined,
        address: formData.address.trim() || undefined,
        gstTin: formData.gstTin.trim() || undefined,
        creditLimit: parseFloat(formData.creditLimit) || 0,
      };

      if (editingTrader) {
        await api.put(`/traders/${editingTrader.id}`, payload);
      } else {
        await api.post('/traders', payload);
      }

      setIsModalOpen(false);
      fetchTraders();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save trader');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this trader profile?')) return;
    try {
      await api.delete(`/traders/${id}`);
      fetchTraders();
    } catch (err: any) {
      alert(err.message || 'Cannot delete trader with active resales or debt balance.');
    }
  };

  const filteredTraders = traders.filter(
    (t) =>
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.contactPerson && t.contactPerson.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.phone && t.phone.includes(searchTerm)) ||
      (t.email && t.email.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  const totalOutstandingAll = traders.reduce((acc, t) => acc + (t.totalOutstanding || 0), 0);

  return (
    <AppLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <Users2 className="h-6 w-6 text-teal-400" />
            Traders & Wholesale Buyers Directory
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage buyer credit terms, track individual accounts receivable debt, and monitor credit limits.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchTraders}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-md shadow-teal-950 transition-all hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Trader</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Registered Buyers</p>
          <h3 className="text-xl font-bold text-white mt-1">{traders.length} Accounts</h3>
          <span className="text-[11px] text-teal-400">In wholesale network</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Total Trader Receivables</p>
          <h3 className="text-xl font-bold text-teal-400 mt-1">{formatCurrency(totalOutstandingAll)}</h3>
          <span className="text-[11px] text-teal-500/80">Pending debt recovery</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Over-Limit Risk Accounts</p>
          <h3 className="text-xl font-bold text-amber-400 mt-1">
            {traders.filter((t) => t.isOverCreditLimit).length} Accounts
          </h3>
          <span className="text-[11px] text-amber-500/80">Exceeding safe credit line</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search trader name, contact, phone..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {/* Traders Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Trader Business</th>
                <th className="px-4 py-3.5">Contact Person</th>
                <th className="px-4 py-3.5">Contact Info</th>
                <th className="px-4 py-3.5 text-right">Credit Limit</th>
                <th className="px-4 py-3.5 text-right font-bold text-white">Outstanding Debt</th>
                <th className="px-4 py-3.5">Credit Utilization</th>
                <th className="px-4 py-3.5 text-center">Collect</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-500">
                    <RefreshCw className="h-5 w-5 animate-spin mx-auto text-teal-400 mb-2" />
                    Loading wholesale traders...
                  </td>
                </tr>
              ) : filteredTraders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-500">
                    No traders found
                  </td>
                </tr>
              ) : (
                filteredTraders.map((t) => {
                  const debt = t.totalOutstanding || 0;
                  const limit = t.creditLimit || 50000;
                  const pct = Math.min(100, Math.round((debt / limit) * 100));
                  return (
                    <tr key={t.id} className="hover:bg-slate-850/50 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-bold text-white text-sm">{t.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono">TRADER-#{t.id}</p>
                      </td>
                      <td className="px-4 py-4 text-slate-200 font-medium">{t.contactPerson || '-'}</td>
                      <td className="px-4 py-4 space-y-1">
                        {t.phone && (
                          <p className="flex items-center gap-1.5 text-slate-300 text-[11px]">
                            <Phone className="h-3 w-3 text-slate-500" />
                            {t.phone}
                          </p>
                        )}
                        {t.email && (
                          <p className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                            <Mail className="h-3 w-3 text-slate-500" />
                            {t.email}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-slate-300">
                        {formatCurrency(t.creditLimit || 0)}
                      </td>
                      <td className="px-4 py-4 text-right font-mono font-bold text-teal-400 text-sm">
                        {formatCurrency(debt)}
                      </td>
                      <td className="px-4 py-4 min-w-[140px]">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-slate-400">
                            <span>{pct}% utilized</span>
                            {t.isOverCreditLimit && (
                              <span className="text-rose-400 font-bold flex items-center gap-0.5">
                                <ShieldAlert className="h-3 w-3" /> Over Limit
                              </span>
                            )}
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                t.isOverCreditLimit
                                  ? 'bg-rose-500'
                                  : pct > 75
                                  ? 'bg-amber-500'
                                  : 'bg-teal-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        {debt > 0 ? (
                          <Link
                            href={`/collections?traderId=${t.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-950/60 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-700 text-[11px] font-semibold transition-all"
                          >
                            <HandCoins className="h-3 w-3" />
                            Collect
                          </Link>
                        ) : (
                          <span className="text-[10px] text-emerald-400 font-semibold">Clean</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEditModal(t)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                            title="Edit Trader"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(t.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
                            title="Delete Trader"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTrader ? `Edit Trader #${editingTrader.id}` : 'Add Wholesale Trader Profile'}
        subtitle="Register buyer account and assign revolving credit limit"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Trader Business Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Al-Noor Jewelers, City Fabricators"
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Person</label>
              <input
                type="text"
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                placeholder="e.g. Tariq Mansour"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Credit Limit ($)</label>
              <input
                type="number"
                step="any"
                min="0"
                value={formData.creditLimit}
                onChange={(e) => setFormData({ ...formData, creditLimit: e.target.value })}
                placeholder="e.g. 50000"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g. +1-555-7788"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. procure@alnoorjewels.com"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Business Address</label>
            <textarea
              rows={2}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="e.g. 14 Souk Gold Market, Central City"
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md shadow-teal-950 transition-all flex items-center gap-1.5"
            >
              {submitting ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>{editingTrader ? 'Update Trader' : 'Save Trader'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
