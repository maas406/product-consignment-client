import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Phone, Lock, ArrowRight, AlertCircle, Truck, Store, Eye, EyeClosed } from 'lucide-react';
import { Role } from '../../types';
import toast from 'react-hot-toast';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    role: 'CONSIGNOR' as Role,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [show, setShow] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await register(formData);
      toast.success('Registration successful! Please sign in with your new account.');
      navigate('/login');
    } catch (err) {
      const msg = (err as Error).message || 'Registration failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h3 className="text-xl font-bold text-foreground">Create Your Account</h3>
        <p className="text-xs text-muted-foreground mt-1">Select your role and start managing consignments</p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Role Selector Cards */}
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-2">Select Account Type</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'CONSIGNOR', label: 'Consignor', label2: 'Dealer', desc: 'Supplier', icon: Truck },
              { id: 'CONSIGNEE', label: 'Consignee', label2: 'Customer', desc: 'Retailer', icon: Store },
            ].map((roleOption) => {
              const Icon = roleOption.icon;
              const isSelected = formData.role === roleOption.id;
              return (
                <button
                  key={roleOption.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, role: roleOption.id as Role })}
                  className={`p-2 rounded-2xl border text-center transition flex flex-col items-center justify-center ${
                    isSelected
                      ? 'bg-primary/20 border-primary text-foreground shadow-lg'
                      : 'bg-input border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-1 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                  <span className="text-xs font-bold block">{roleOption.label}</span>
                  <span className="text-[9px] opacity-75">{roleOption.label2}</span>
                  <span className="text-[9px] opacity-75">{roleOption.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">First Name *</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                name="firstName"
                required
                value={formData.firstName}
                onChange={handleChange}
                placeholder="abdul"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-input border border-border text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Last Name *</label>
            <input
              type="text"
              name="lastName"
              required
              value={formData.lastName}
              onChange={handleChange}
              placeholder="ahmad"
              className="w-full px-3 py-2.5 rounded-xl bg-input border border-border text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Email Address *</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="abdul@example.com"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-input border border-border text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Phone Number</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+234 12345678"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-input border border-border text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Password *</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type={show ? "text" : "password"}
              name="password"
              required
              minLength={6}
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-input border border-border text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
            />
            <button className='absolute right-4 top-2 text-muted-foreground' type="button" onClick={() => setShow(!show)}>
              {show ? <Eye size={20} /> : <EyeClosed size={20}/>}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-4 rounded-xl font-bold text-xs text-primary-foreground bg-primary hover:bg-primary/90 shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-primary-foreground/20 border-t-primary-foreground rounded-full animate-spin" />
          ) : (
            <>
              Register Account <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-xs text-muted-foreground">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-primary hover:opacity-80 transition">
          Sign In
        </Link>
      </div>
    </div>
  );
};
