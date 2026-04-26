import { useState, useEffect } from 'react';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';
import { toast } from 'react-toastify';

export default function MerchantDashboard() {
  const { user, logout } = useAuthStore();
  const [kycData, setKycData] = useState(null);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    full_name: '', email: '', phone_number: '',
    business_name: '', business_type: '', expected_monthly_volume: ''
  });

  const [files, setFiles] = useState({ pan_card: null, aadhaar_card: null, bank_statement: null });

  useEffect(() => {
    fetchKYC();
  }, []);

  const fetchKYC = async () => {
    try {
      const res = await api.get('/my-kyc');
      setKycData(res.data);
      setFormData({
        full_name: res.data.full_name || '',
        email: res.data.email || '',
        phone_number: res.data.phone_number || '',
        business_name: res.data.business_name || '',
        business_type: res.data.business_type || '',
        expected_monthly_volume: res.data.expected_monthly_volume || ''
      });
    } catch (err) {
      toast.error('Error fetching KYC data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size cannot exceed 5MB');
        e.target.value = null;
        return;
      }
      setFiles({ ...files, [e.target.name]: file });
    }
  };

  const saveDraft = async () => {
    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    Object.keys(files).forEach(key => { if (files[key]) data.append(key, files[key]) });

    try {
      await api.post('/kyc/save-draft', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Draft saved successfully');
      fetchKYC();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error saving draft');
    }
  };

  const submitKyc = async () => {
    // Save draft first to ensure everything is saved
    await saveDraft();
    try {
      await api.post('/kyc/submit');
      toast.success('KYC Submitted Successfully');
      fetchKYC();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error submitting KYC');
    }
  };

  if (loading) return <div className="p-10 text-center">Loading...</div>;

  const isEditable = kycData?.status === 'draft' || kycData?.status === 'more_info_requested';

  return (
    <div className="min-h-screen text-slate-900">
      <nav className="glass-card sticky top-4 mx-4 px-6 py-4 flex justify-between items-center z-50 mt-4 border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#0f172a] rounded-lg flex items-center justify-center shadow-sm">
            <span className="text-white font-bold text-lg">P</span>
          </div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">Merchant Portal</h1>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-slate-500 font-medium hidden md:block text-sm">Welcome, <span className="text-slate-900">{user.username}</span></span>
          <button onClick={logout} className="px-4 py-2 text-slate-600 font-semibold hover:bg-slate-100 rounded-lg transition-colors text-sm">Logout</button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto mt-12 pb-20 px-4">
        <div className="glass-card overflow-hidden bg-white shadow-xl shadow-slate-200/50">
          <div className="p-8 border-b border-slate-100 bg-slate-50/50">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">KYC Application</h2>
                <p className="text-slate-500 mt-1 text-sm">Please provide the required information to verify your identity</p>
              </div>
              <span className={`status-badge ${
                kycData?.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 
                kycData?.status === 'rejected' ? 'bg-rose-100 text-rose-700' : 
                'bg-amber-100 text-amber-700'
              }`}>
                {kycData?.status.replace('_', ' ')}
              </span>
            </div>

            {kycData?.rejection_reason && (
              <div className="mt-6 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 flex gap-3 items-center">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p className="text-sm"><strong>Reviewer Feedback:</strong> {kycData.rejection_reason}</p>
              </div>
            )}
          </div>

          <div className="p-8">
            <div className="flex justify-between items-center mb-10 relative">
              <div className="absolute left-0 top-1/2 w-full h-px bg-slate-200 -z-10"></div>
              {[1, 2, 3].map(s => (
                <div key={s} className="flex flex-col items-center gap-2 bg-white px-6">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                    step === s ? 'bg-amber-500 text-white ring-4 ring-amber-50' : 
                    step > s ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {step > s ? '✓' : s}
                  </div>
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${step === s ? 'text-amber-600' : 'text-slate-400'}`}>
                    {s === 1 ? 'Personal' : s === 2 ? 'Business' : 'Documents'}
                  </span>
                </div>
              ))}
            </div>

            <div className="min-h-[300px]">
              {step === 1 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-slate-900 border-l-4 border-amber-500 pl-3">Personal Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                      <input disabled={!isEditable} className="input-field" name="full_name" value={formData.full_name} onChange={handleInputChange} placeholder="As per official documents" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                      <input disabled={!isEditable} className="input-field" type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="e.g. name@company.com" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Phone Number</label>
                      <input disabled={!isEditable} className="input-field" name="phone_number" value={formData.phone_number} onChange={handleInputChange} placeholder="Primary contact number" />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-slate-900 border-l-4 border-amber-500 pl-3">Business Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Business Legal Name</label>
                      <input disabled={!isEditable} className="input-field" name="business_name" value={formData.business_name} onChange={handleInputChange} placeholder="Company Name Ltd." />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Business Category</label>
                      <input disabled={!isEditable} className="input-field" name="business_type" value={formData.business_type} onChange={handleInputChange} placeholder="e.g. Retail, SaaS" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Expected Monthly Volume (USD)</label>
                      <input disabled={!isEditable} className="input-field" type="number" name="expected_monthly_volume" value={formData.expected_monthly_volume} onChange={handleInputChange} placeholder="0.00" />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-bold text-slate-900 border-l-4 border-amber-500 pl-3">Document Verification</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {['pan_card', 'aadhaar_card', 'bank_statement'].map(field => (
                      <div key={field} className="border border-slate-200 rounded-xl p-5 hover:bg-slate-50 transition-colors">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                            </div>
                            <div>
                              <label className="block font-bold text-slate-800 capitalize text-sm">{field.replace('_', ' ')}</label>
                              <p className="text-xs text-slate-400">PDF or Image (Max 5MB)</p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2 w-full md:w-auto">
                            {kycData?.[field] && (
                              <a href={kycData[field].startsWith('http') ? kycData[field] : `${import.meta.env.VITE_BASE_URL || 'http://localhost:8000'}${kycData[field]}`} 
                                 target="_blank" rel="noreferrer" 
                                 className="text-amber-600 font-bold text-xs hover:underline flex items-center gap-1">
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                                View File
                              </a>
                            )}
                            <input disabled={!isEditable} type="file" name={field} onChange={handleFileChange} className="text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-bold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100 cursor-pointer disabled:opacity-50" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between mt-12 pt-8 border-t border-slate-100">
              <button onClick={() => setStep(s => Math.max(1, s - 1))} disabled={step === 1} className="btn-secondary disabled:opacity-30 text-sm">Previous</button>
              
              <div className="flex gap-3">
                {isEditable && <button onClick={saveDraft} className="btn-secondary text-sm">Save Draft</button>}
                
                {step < 3 ? (
                  <button onClick={() => setStep(s => Math.min(3, s + 1))} className="w-32 py-2 bg-[#0f172a] text-white font-bold text-sm rounded-lg shadow-sm hover:bg-slate-800 transition-all active:scale-95">Continue</button>
                ) : (
                  isEditable && (
                    <button onClick={submitKyc} className="px-10 py-2 bg-[#0f172a] text-white font-bold text-sm rounded-lg shadow-sm hover:bg-slate-800 transition-all active:scale-95">
                      Submit Application
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
