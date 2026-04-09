import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  ArrowUpRight,
  TrendingUp,
  Users,
  FileCheck,
  Upload
} from "lucide-react";
import { motion } from "motion/react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { useTranslation } from "react-i18next";

const StatCard = ({ icon: Icon, label, value, trend, color }: any) => (
  <motion.div 
    whileHover={{ y: -4 }}
    className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm"
  >
    <div className="flex items-start justify-between mb-4">
      <div className={`p-3 rounded-2xl ${color} bg-opacity-10 text-opacity-100`}>
        <Icon size={24} className={color.replace('bg-', 'text-')} />
      </div>
      {trend && (
        <span className="flex items-center gap-1 text-xs font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-lg">
          <TrendingUp size={12} />
          {trend}
        </span>
      )}
    </div>
    <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">{label}</h3>
    <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{value}</p>
  </motion.div>
);

export default function Dashboard({ user }: { user: any }) {
  const { t } = useTranslation();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.reports.getAll().then(setReports).finally(() => setLoading(false));
  }, []);

  const stats = [
    { icon: FileText, label: "Total Reports", value: reports.length, trend: "+12%", color: "bg-blue-500" },
    { icon: Clock, label: "Pending Review", value: reports.filter(r => r.status === 'pending').length, color: "bg-amber-500" },
    { icon: FileCheck, label: "Approved", value: reports.filter(r => r.status === 'approved').length, trend: "+5%", color: "bg-emerald-500" },
    { icon: Users, label: "Total Patients", value: new Set(reports.map(r => r.patientName)).size, color: "bg-indigo-500" },
  ];

  const chartData = [
    { name: "Mon", reports: 4 },
    { name: "Tue", reports: 7 },
    { name: "Wed", reports: 5 },
    { name: "Thu", reports: 8 },
    { name: "Fri", reports: 12 },
    { name: "Sat", reports: 3 },
    { name: "Sun", reports: 6 },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t("welcome")}, {user.name}</h1>
          <p className="text-slate-500 dark:text-slate-400">Here's what's happening with your medical reports today.</p>
        </div>
        <Link 
          to="/upload"
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-600/20 transition-all"
        >
          <Upload size={20} />
          {t("generateReport")}
        </Link>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Report Activity</h2>
            <select className="bg-slate-50 dark:bg-slate-800 text-sm border-none rounded-lg px-3 py-1 outline-none text-slate-600 dark:text-slate-400">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="reports" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorReports)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">{t("recentReports")}</h2>
          <div className="space-y-4">
            {loading ? (
              <div className="animate-pulse space-y-4">
                {[1,2,3].map(i => <div key={i} className="h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl" />)}
              </div>
            ) : reports.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="mx-auto text-slate-300 mb-3" size={40} />
                <p className="text-slate-500 text-sm">No reports generated yet.</p>
              </div>
            ) : (
              reports.slice(0, 5).map((report) => (
                <Link 
                  key={report.id} 
                  to={`/reports/${report.id}`}
                  className="flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                >
                  <div className={`p-3 rounded-xl ${
                    report.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    <FileText size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{report.patientName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{report.type}</p>
                  </div>
                  <ArrowUpRight size={16} className="text-slate-300 group-hover:text-blue-600 transition-colors" />
                </Link>
              ))
            )}
          </div>
          {reports.length > 5 && (
            <Link to="/history" className="block text-center text-sm font-semibold text-blue-600 mt-6 hover:underline">
              View All Reports
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
