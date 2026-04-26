import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { toast } from 'react-toastify';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(username, password);
      const user = JSON.parse(localStorage.getItem('user'));
      if (user.role === 'merchant') navigate('/merchant');
      else navigate('/reviewer');
    } catch (error) {
      toast.error('Invalid credentials');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-4">
      <div className="glass-card px-8 py-10 w-full max-w-md">
        <div className="text-center mb-10">
          <h3 className="text-2xl font-bold text-slate-900">Sign in to your account</h3>
          <p className="text-slate-500 mt-2">Access your KYC management dashboard</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2" htmlFor="username">Username</label>
            <input 
              type="text" 
              placeholder="e.g. john_doe"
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
          <div className="pt-2">
            <button className="w-full btn-primary">
              Sign In
            </button>
          </div>
          <p className="mt-8 text-sm text-center text-slate-600">
            Don't have an account? <Link to="/signup" className="text-amber-600 font-bold hover:text-amber-700 transition-colors">Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
