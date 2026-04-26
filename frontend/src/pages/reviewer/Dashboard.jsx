import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';

export default function ReviewerDashboard() {
  const { user, logout } = useAuthStore();
  const [data, setData] = useState({ metrics: {}, queue: [] });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    try {
      const res = await api.get('/reviewer/queue');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      submitted: 'bg-blue-100 text-blue-800',
      under_review: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      more_info_requested: 'bg-orange-100 text-orange-800',
    };
    return <span className={`px-2 py-1 rounded text-xs font-semibold ${colors[status] || 'bg-gray-100'}`}>{status.replace('_', ' ')}</span>;
  };

  if (loading) return <div className="p-10 text-center">Loading...</div>;

  const { metrics, queue } = data;

  return (
    <div className="min-h-screen text-slate-900">
      <nav className="glass-card sticky top-4 mx-4 px-6 py-4 flex justify-between items-center z-50 mt-4 border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#0f172a] rounded-lg flex items-center justify-center shadow-sm">
            <span className="text-white font-bold text-lg">P</span>
          </div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">Reviewer Portal</h1>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-slate-500 font-medium hidden md:block text-sm">Reviewer: <span className="text-slate-900">{user.username}</span></span>
          <button onClick={logout} className="px-4 py-2 text-slate-600 font-semibold hover:bg-slate-100 rounded-lg transition-colors text-sm">Logout</button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto mt-12 pb-20 px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Total Queue', value: metrics.total_count, color: 'slate', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
            { label: 'Avg Process Time', value: `${metrics.avg_time_hours}h`, color: 'amber', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
            { label: 'Approval Rate', value: `${metrics.approval_rate}%`, color: 'emerald', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
            { label: 'At Risk (>24h)', value: metrics.at_risk, color: 'rose', icon: 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' }
          ].map((item, i) => (
            <div key={i} className="glass-card p-5 bg-white border-b-2" style={{ borderBottomColor: `var(--tw-color-${item.color}-500)` }}>
              <div className="flex justify-between items-start mb-4">
                <div className={`w-10 h-10 rounded-lg bg-${item.color}-50 flex items-center justify-center text-${item.color}-600 shadow-sm`}>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} /></svg>
                </div>
              </div>
              <h3 className="text-xs text-slate-500 font-bold uppercase tracking-wider">{item.label}</h3>
              <p className="text-2xl font-bold text-slate-900 mt-1">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="glass-card overflow-hidden bg-white shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900">Application Queue</h2>
            <div className="text-xs font-medium text-slate-400">{queue.length} Applications pending</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 text-slate-500 uppercase text-[10px] font-bold tracking-widest border-b border-slate-100">
                  <th className="px-6 py-4">Merchant Name</th>
                  <th className="px-6 py-4">Business Type</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Submission Date</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {queue.map(app => (
                  <tr key={app.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{app.merchant_name}</div>
                      <div className="text-[11px] text-slate-400">App ID: #{app.id}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{app.business_name || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`status-badge ${
                        app.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 
                        app.status === 'rejected' ? 'bg-rose-100 text-rose-700' : 
                        app.status === 'submitted' ? 'bg-blue-100 text-blue-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {app.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 font-medium">
                      {new Date(app.updated_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => navigate(`/reviewer/application/${app.id}`)}
                        className="px-4 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg font-bold text-xs hover:bg-[#0f172a] hover:border-[#0f172a] hover:text-white transition-all shadow-sm"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
                {queue.length === 0 && (
                  <tr><td colSpan="5" className="p-12 text-center text-slate-400 font-medium text-sm">No pending applications found in queue</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
