import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';

export default function Signup() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('merchant');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/signup', { username, password, role });
      toast.success('Account created successfully. Please login.');
      navigate('/login');
    } catch (error) {
      toast.error('Error creating account');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-4">
      <div className="glass-card px-8 py-10 w-full max-w-md">
        <div className="text-center mb-10">
          <h3 className="text-2xl font-bold text-slate-900">Create your account</h3>
          <p className="text-slate-500 mt-2">Join our KYC processing platform</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2" htmlFor="username">Username</label>
            <input 
              type="text" 
              placeholder="Pick a unique identifier"
              className="input-field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2" htmlFor="password">Password</label>
            <input 
              type="password" 
              placeholder="••••••••"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2" htmlFor="role">Account Type</label>
            <select
              className="input-field"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="merchant">Merchant</option>
              <option value="reviewer">Reviewer</option>
            </select>
          </div>
          <div className="pt-2">
            <button className="w-full btn-primary">
              Create Account
            </button>
          </div>
          <p className="mt-8 text-sm text-center text-slate-600">
            Already have an account? <Link to="/login" className="text-amber-600 font-bold hover:text-amber-700 transition-colors">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
