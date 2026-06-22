import React from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api.service";
import { ArrowLeft, Printer, FileText, CheckCircle, Clock, AlertTriangle } from "lucide-react";

export const InvoicePage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: invoice, isLoading, error } = useQuery({
    queryKey: ["invoices", id],
    queryFn: () => api.get(`billing/invoices/${id}`),
    enabled: !!id,
  });

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return <div className="p-8 text-center text-slate-500">Loading invoice details...</div>;
  }

  if (error || !invoice) {
    return (
      <div className="p-8 max-w-xl mx-auto text-center space-y-4">
        <AlertTriangle className="h-10 w-10 text-red-500 mx-auto" />
        <h3 className="font-bold text-slate-800">Invoice Not Found</h3>
        <p className="text-xs text-slate-400">The invoice record could not be found or you do not have permission to view it.</p>
        <button onClick={() => navigate(-1)} className="text-xs text-indigo-600 font-semibold hover:underline">
          Go Back
        </button>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status.toUpperCase()) {
      case "PAID":
        return <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
      case "PENDING":
        return <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "PAID":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400";
      case "PENDING":
        return "bg-amber-100 text-amber-800 dark:bg-amber-950/20 dark:text-amber-400";
      default:
        return "bg-rose-100 text-rose-800 dark:bg-rose-950/20 dark:text-rose-400";
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Back & Print Toolbar */}
      <div className="flex justify-between items-center print:hidden">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Billing</span>
        </button>
        <button
          onClick={handlePrint}
          className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-md transition-colors"
        >
          <Printer className="h-4 w-4" />
          <span>Print Invoice</span>
        </button>
      </div>

      {/* Invoice Card */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-2xl shadow-sm overflow-hidden p-8 space-y-8 print:border-none print:shadow-none print:bg-transparent">
        {/* Brand Header */}
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-xl bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
                ContentPilot
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-xs">
              ContentPilot SaaS Billing Services Ltd.
              <br />
              Secure Payment and Regional Pricing Engine.
            </p>
          </div>
          <div className="text-right space-y-1">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">INVOICE</h2>
            <p className="text-xs font-semibold text-slate-500">{invoice.invoiceNumber}</p>
          </div>
        </div>

        {/* Invoice Meta details */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-slate-100 dark:border-slate-850 text-xs">
          <div className="space-y-1">
            <span className="text-slate-400 block">Date Issued</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {new Date(invoice.issuedAt).toLocaleDateString()}
            </span>
          </div>
          <div className="space-y-1">
            <span className="text-slate-400 block">Due Date</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {new Date(new Date(invoice.issuedAt).getTime() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}
            </span>
          </div>
          <div className="space-y-1">
            <span className="text-slate-400 block">Payment Method</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Credit Card / Gateway Provider
            </span>
          </div>
          <div className="space-y-1 text-right">
            <span className="text-slate-400 block">Payment Status</span>
            <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${getStatusColor(invoice.status)}`}>
              {getStatusIcon(invoice.status)}
              <span className="ml-1">{invoice.status}</span>
            </span>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="pt-6 border-t border-slate-100 dark:border-slate-850">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 font-semibold">
                <th className="pb-3 w-3/5">Item Description</th>
                <th className="pb-3 text-center">Duration</th>
                <th className="pb-3 text-right">Rate</th>
                <th className="pb-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-900">
              <tr className="text-slate-700 dark:text-slate-300">
                <td className="py-4">
                  <div className="font-bold text-slate-800 dark:text-white">
                    {invoice.subscription?.plan?.name || "Premium"} Subscription Plan
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    Access to high fidelity wizard scheduling, automated publishing worker, and AI captions.
                  </div>
                </td>
                <td className="py-4 text-center">1 Month</td>
                <td className="py-4 text-right">
                  {invoice.currency} {Number(invoice.subtotal).toLocaleString()}
                </td>
                <td className="py-4 text-right font-semibold">
                  {invoice.currency} {Number(invoice.subtotal).toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Breakdown Calculation */}
        <div className="flex justify-end pt-6 border-t border-slate-100 dark:border-slate-850">
          <div className="w-full md:w-1/2 space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {invoice.currency} {Number(invoice.subtotal).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Regional Tax (11%)</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {invoice.currency} {Number(invoice.tax).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Discount Applied</span>
              <span className="font-semibold text-emerald-500">
                {invoice.currency} {Number(invoice.discount).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800 font-bold text-slate-800 dark:text-white text-sm">
              <span>Grand Total Due</span>
              <span className="text-indigo-600 dark:text-indigo-400">
                {invoice.currency} {Number(invoice.total).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Print Disclaimer */}
        <div className="pt-8 border-t border-slate-150 dark:border-slate-850 text-[10px] text-slate-400 text-center">
          Thank you for choosing ContentPilot. If you have questions about regional VAT details or currency multipliers, open a ticket in settings help desk.
        </div>
      </div>
    </div>
  );
};
