import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    full_name: '',
    roll_number: '',
    email: '',
    phone: '',
    department_id: '',
    year_of_study: '1',
    section: 'A',
    gender: 'Male',
    password: '',
    confirm_password: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const { registerStudent } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/public/departments')
      .then((res) => {
        const list = res.data.departments || [];
        setDepartments(list);
        if (list.length > 0) {
          setForm((prev) => ({ ...prev, department_id: String(list[0].id) }));
        }
      })
      .catch(console.error);
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      toast.error('Passwords do not match.');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await registerStudent({
        full_name: form.full_name,
        roll_number: form.roll_number.toUpperCase(),
        email: form.email,
        phone: form.phone,
        department_id: Number(form.department_id),
        year_of_study: Number(form.year_of_study),
        section: form.section.toUpperCase(),
        gender: form.gender,
        password: form.password,
      });
      toast.success('Student account created! Welcome to CampusConnect.');
      navigate('/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-au-grey py-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="au-card p-8">
          <span className="rounded-full bg-au-red/10 px-3 py-1 text-xs font-bold uppercase text-au-red">
            Anurag University Student Onboarding
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold text-au-navy">
            Student Registration
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Register once to join university sports, track tournaments, and book indoor sports courts instantly.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="au-label">Full Name</label>
              <input
                name="full_name"
                required
                value={form.full_name}
                onChange={handleChange}
                placeholder="e.g. Karthikeya Reddy"
                className="au-input"
              />
            </div>

            <div>
              <label className="au-label">University Student ID / Roll No.</label>
              <input
                name="roll_number"
                required
                value={form.roll_number}
                onChange={handleChange}
                placeholder="e.g. 24EG105A45"
                className="au-input uppercase"
              />
            </div>

            <div>
              <label className="au-label">Mobile Number</label>
              <input
                name="phone"
                required
                pattern="[0-9]{10}"
                value={form.phone}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                className="au-input"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="au-label">University Email</label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="student@anurag.edu.in"
                className="au-input"
              />
            </div>

            <div>
              <label className="au-label">Department</label>
              <select name="department_id" value={form.department_id} onChange={handleChange} className="au-input">
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} – {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="au-label">Year of Study</label>
                <select name="year_of_study" value={form.year_of_study} onChange={handleChange} className="au-input">
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                </select>
              </div>
              <div>
                <label className="au-label">Section</label>
                <input name="section" required maxLength={5} value={form.section} onChange={handleChange} className="au-input uppercase" />
              </div>
            </div>

            <div>
              <label className="au-label">Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange} className="au-input">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div />

            <div>
              <label className="au-label">Password</label>
              <input
                type="password"
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                className="au-input"
              />
            </div>

            <div>
              <label className="au-label">Confirm Password</label>
              <input
                type="password"
                name="confirm_password"
                required
                value={form.confirm_password}
                onChange={handleChange}
                placeholder="Re-enter password"
                className="au-input"
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <button type="submit" disabled={submitting} className="au-btn-red w-full py-3">
                <UserPlus className="h-4 w-4" />
                {submitting ? 'Creating Account...' : 'Register as Student'}
              </button>
            </div>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-au-navy hover:text-au-red hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
