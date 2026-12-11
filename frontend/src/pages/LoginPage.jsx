import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DEMO_ACCOUNTS = [
  { role: 'Student', email: 'student@anurag.edu.in', desc: 'Aarav Sharma (CSE)' },
  { role: 'Faculty', email: 'faculty@anurag.edu.in', desc: 'Dr. Srinivas Rao' },
  { role: 'Coordinator', email: 'coordinator@anurag.edu.in', desc: 'Coach Kiran Kumar' },
  { role: 'Admin', email: 'admin@anurag.edu.in', desc: 'Ramesh Babu' },
  { role: 'Director', email: 'director@anurag.edu.in', desc: 'Dr. Venkateshwarlu Nair' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, getDashboardPath } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await login(email, password);
      toast.success(`Welcome back, ${data.user.full_name}!`);
      navigate(getDashboardPath(data.user.role));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Campus@123');
  };

  return (
    <div className="bg-au-grey py-12">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Login Form */}
        <div className="au-card p-8 lg:col-span-7">
          <span className="rounded-full bg-au-red/10 px-3 py-1 text-xs font-bold uppercase text-au-red">
            Anurag University Portal
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold text-au-navy">
            Sign In to CampusConnect
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Role-based access for Students, Faculty, Sports Coordinators, Administrators & Sports Director.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label className="au-label">University Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@anurag.edu.in"
                  className="au-input pl-10"
                />
              </div>
            </div>

            <div>
              <label className="au-label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="au-input pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="au-btn-red w-full py-3">
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New Anurag University student?{' '}
            <Link to="/register" className="font-bold text-au-red hover:underline">
              Create Student Account
            </Link>
          </p>
        </div>

        {/* Demo Accounts Box */}
        <div className="rounded-2xl bg-au-navy p-7 text-white shadow-card lg:col-span-5">
          <div className="flex items-center gap-2 text-red-300">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Demo Credentials (Click to Fill)</span>
          </div>
          <h2 className="mt-2 font-heading text-xl font-bold">Explore All 5 Roles</h2>
          <p className="mt-1 text-xs text-slate-300">
            Password for all demo accounts: <code className="rounded bg-white/15 px-1.5 py-0.5 text-white">Campus@123</code>
          </p>

          <div className="mt-5 space-y-2.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemo(acc.email)}
                className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-left transition hover:bg-white/20"
              >
                <div>
                  <p className="text-xs font-bold text-red-300">{acc.role}</p>
                  <p className="text-xs font-medium text-white">{acc.email}</p>
                  <p className="text-[11px] text-slate-300">{acc.desc}</p>
                </div>
                <span className="rounded-full bg-au-red px-2.5 py-1 text-[10px] font-bold">Fill</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
