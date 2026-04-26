import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';
import { toast } from 'react-toastify';

export default function ApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [appData, setAppData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState('');

  useEffect(() => {
    fetchApplication();
  }, [id]);

  const fetchApplication = async () => {
    try {
      const res = await api.get(`/reviewer/application/${id}`);
      setAppData(res.data);
    } catch (err) {
      toast.error('Error fetching application');
      navigate('/reviewer');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action) => {
    if ((action === 'rejected' || action === 'more_info_requested') && !reason.trim()) {
      toast.error('Please provide a reason for this action.');
      return;
    }

    try {
      await api.post('/reviewer/action', {
        submission_id: appData.id,
        action,
        reason
      });
      toast.success(`Application marked as ${action.replace('_', ' ')}`);
      fetchApplication();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error performing action');
    }
  };

  if (loading || !appData) return <div className="p-10 text-center">Loading...</div>;

  const getStatusBadge = (status) => {
    const colors = {
      submitted: 'bg-blue-100 text-blue-800',
      under_review: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      more_info_requested: 'bg-orange-100 text-orange-800',
    };
    return <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${colors[status] || 'bg-gray-100'}`}>{status.replace('_', ' ')}</span>;
  };

  const isResolved = appData.status === 'approved' || appData.status === 'rejected';

  return (
    <div className="min-h-screen text-slate-900 pb-20">
      <nav className="glass-card sticky top-4 mx-4 px-6 py-4 flex justify-between items-center z-50 mt-4 border-slate-200">
        <div className="flex items-center gap-3">
          <Link to="/reviewer" className="w-9 h-9 bg-slate-100 text-slate-600 rounded-lg flex items-center justify-center hover:bg-[#0f172a] hover:text-white transition-all">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </Link>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">Review Application</h1>
        </div>
        <button onClick={logout} className="px-4 py-2 text-slate-600 font-semibold hover:bg-slate-100 rounded-lg transition-colors text-sm">Logout</button>
      </nav>

      <main className="max-w-4xl mx-auto mt-12 px-4 space-y-8">
        <div className="glass-card p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white border-l-8 border-l-[#0f172a]">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-[#0f172a] rounded-xl flex items-center justify-center text-white text-2xl font-bold shadow-sm">
              {appData.merchant_name[0].toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{appData.merchant_name}</h2>
              <p className="text-slate-500 text-sm mt-1">Submitted on {new Date(appData.updated_at).toLocaleDateString()}</p>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Current Status</span>
            <span className={`status-badge px-4 py-1 ${
              appData.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 
              appData.status === 'rejected' ? 'bg-rose-100 text-rose-700' : 
              'bg-amber-100 text-amber-700'
            }`}>
              {appData.status.replace('_', ' ')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-card p-8 bg-white">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <svg className="w-4 h-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              Personal Details
            </h3>
            <div className="space-y-6">
              {[
                { label: 'Full Name', value: appData.full_name },
                { label: 'Email Address', value: appData.email },
                { label: 'Phone Number', value: appData.phone_number }
              ].map((item, i) => (
                <div key={i}>
                  <p className="text-xs font-medium text-slate-400 mb-1">{item.label}</p>
                  <p className="text-slate-900 font-semibold">{item.value || 'Not provided'}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-8 bg-white">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <svg className="w-4 h-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
              Business Details
            </h3>
            <div className="space-y-6">
              {[
                { label: 'Business Name', value: appData.business_name },
                { label: 'Business Type', value: appData.business_type },
                { label: 'Monthly Volume', value: appData.expected_monthly_volume ? `$${appData.expected_monthly_volume}` : null }
              ].map((item, i) => (
                <div key={i}>
                  <p className="text-xs font-medium text-slate-400 mb-1">{item.label}</p>
                  <p className="text-slate-900 font-semibold">{item.value || 'Not provided'}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-card p-8 bg-white">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
            <svg className="w-4 h-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            Submitted Documents
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {['pan_card', 'aadhaar_card', 'bank_statement'].map(doc => (
              <div key={doc} className="group border border-slate-200 rounded-xl p-6 hover:bg-slate-50 transition-all flex flex-col items-center text-center">
                <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400 group-hover:text-amber-600 mb-4 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                </div>
                <span className="font-bold text-slate-800 text-sm mb-1 capitalize">{doc.replace('_', ' ')}</span>
                {appData[doc] ? (
                  <a href={appData[doc].startsWith('http') ? appData[doc] : `${import.meta.env.VITE_BASE_URL || 'http://localhost:8000'}${appData[doc]}`} target="_blank" rel="noreferrer" className="text-amber-600 font-bold text-xs hover:underline mt-2">
                    View Document
                  </a>
                ) : (
                  <span className="text-rose-500 text-[11px] font-bold uppercase mt-2">Not provided</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {!isResolved && (
          <div className="glass-card p-8 border-t-4 border-t-amber-500 bg-white shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-2">
              Reviewer Actions
            </h3>
            
            {(appData.status === 'submitted' || appData.status === 'under_review') && (
              <div className="mb-8">
                <label className="block text-sm font-medium text-slate-700 mb-3">Add a note for the merchant (Required for Reject/Info)</label>
                <textarea 
                  className="input-field min-h-[100px] resize-none" 
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Type your feedback here..."
                />
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {appData.status === 'submitted' && (
                <button onClick={() => handleAction('under_review')} className="px-8 py-2 bg-amber-500 text-white rounded-lg font-bold text-sm shadow-sm hover:bg-amber-600 transition-all active:scale-95">
                  Begin Review
                </button>
              )}
              
              {appData.status === 'under_review' && (
                <>
                  <button onClick={() => handleAction('approved')} className="px-8 py-2 bg-emerald-600 text-white rounded-lg font-bold text-sm shadow-sm hover:bg-emerald-700 transition-all active:scale-95">
                    Approve
                  </button>
                  <button onClick={() => handleAction('rejected')} className="px-8 py-2 bg-rose-600 text-white rounded-lg font-bold text-sm shadow-sm hover:bg-rose-700 transition-all active:scale-95">
                    Reject
                  </button>
                  <button onClick={() => handleAction('more_info_requested')} className="px-8 py-2 bg-[#0f172a] text-white rounded-lg font-bold text-sm shadow-sm hover:bg-slate-800 transition-all active:scale-95">
                    Request Info
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
