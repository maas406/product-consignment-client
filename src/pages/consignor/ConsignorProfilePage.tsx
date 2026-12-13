import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api';
import { User as UserIcon, Building2, Lock, Save, Trash2 } from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export const ConsignorProfilePage: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    bankName: user?.profile?.bankName || '',
    accountNumber: user?.profile?.accountNumber || '',
    accountName: user?.profile?.accountName || '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await authApi.deleteAccount();
      toast.success('Account deleted successfully');
      logout();
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.updateProfile(profileData);
      if (res.success && res.data) {
        updateUser(res.data);
        toast.success('Profile and bank details updated successfully!');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      toast.error('Enter both current and new passwords');
      return;
    }
    try {
      await authApi.changePassword(passwordData);
      toast.success('Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-black text-foreground">Profile & Bank Settings</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Manage your account information and payout bank details.
        </p>
      </div>

      {/* Account & Bank Info Form */}
      <form onSubmit={handleProfileSubmit} className="p-8 rounded-3xl bg-card border border-border space-y-6 shadow-sm">
        <h3 className="text-base font-bold text-card-foreground flex items-center gap-2">
          <UserIcon className="w-5 h-5 text-primary" /> Account & Bank Payout Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">First Name</label>
            <input
              type="text"
              value={profileData.firstName}
              onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Last Name</label>
            <input
              type="text"
              value={profileData.lastName}
              onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">Phone Number</label>
          <input
            type="text"
            value={profileData.phone}
            onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="pt-4 border-t border-border space-y-4">
          <h4 className="text-xs font-bold text-card-foreground flex items-center gap-2 uppercase tracking-wider">
            <Building2 className="w-4 h-4 text-emerald-500" /> Payout Bank Account Info
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Bank Name</label>
              <input
                type="text"
                value={profileData.bankName}
                onChange={(e) => setProfileData({ ...profileData, bankName: e.target.value })}
                placeholder="e.g. First Bank"
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Account Number</label>
              <input
                type="text"
                value={profileData.accountNumber}
                onChange={(e) => setProfileData({ ...profileData, accountNumber: e.target.value })}
                placeholder="10-digit number"
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Account Name</label>
              <input
                type="text"
                value={profileData.accountName}
                onChange={(e) => setProfileData({ ...profileData, accountName: e.target.value })}
                placeholder="Full account name"
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-lg flex items-center gap-2 disabled:opacity-50 transition"
          >
            <Save className="w-4 h-4" /> Save Profile Details
          </button>
        </div>
      </form>

      {/* Security Password Form */}
      <form onSubmit={handlePasswordSubmit} className="p-8 rounded-3xl bg-card border border-border space-y-4 shadow-sm">
        <h3 className="text-base font-bold text-card-foreground flex items-center gap-2">
          <Lock className="w-5 h-5 text-amber-500" /> Change Security Password
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Current Password</label>
            <input
              type="password"
              value={passwordData.currentPassword}
              onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">New Password</label>
            <input
              type="password"
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-secondary border border-border text-secondary-foreground hover:bg-secondary/80 text-xs font-bold transition"
          >
            Update Password
          </button>
        </div>
      </form>

      {/* Danger Zone */}
      <div className="p-6 rounded-3xl bg-card border border-rose-500/30 space-y-4">
        <h3 className="text-base font-bold text-rose-500 flex items-center gap-2">
          <Trash2 className="w-5 h-5" /> Danger Zone
        </h3>
        <p className="text-xs text-muted-foreground">
          Permanently delete your account. This cannot be undone. You will be blocked from deleting an
          account that still has active consignments or payment history.
        </p>
        <button
          onClick={() => setDeleteOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/40 text-xs font-bold transition flex items-center gap-2"
        >
          <Trash2 className="w-4 h-4" /> Delete My Account
        </button>
      </div>

      <Modal isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete Account?" maxWidth="md">
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground leading-relaxed">
            This action permanently deletes your account and all personal data. Any consignment batches
            or payments tied to this account must first be cleared.
          </p>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setDeleteOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-secondary border border-border text-secondary-foreground text-xs font-bold transition"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteAccount}
              disabled={deleting}
              className="px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold transition disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Yes, Delete My Account'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
