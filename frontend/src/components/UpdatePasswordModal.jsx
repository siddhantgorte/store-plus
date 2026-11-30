import { useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, Circle } from 'lucide-react';
import Modal from './Modal';
import FormField from './FormField';
import { authApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { getPasswordChecks, validatePassword } from '../utils/validation';

export default function UpdatePasswordModal({ open, onClose }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const checks = getPasswordChecks(newPassword);

  const resetAndClose = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setErrors({});
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!currentPassword) nextErrors.currentPassword = 'Current password is required';
    const pwErr = validatePassword(newPassword);
    if (pwErr) nextErrors.newPassword = pwErr;
    if (newPassword === currentPassword && newPassword) {
      nextErrors.newPassword = 'New password must be different from current password';
    }
    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await authApi.updatePassword({ currentPassword, newPassword });
      toast.success('Password updated successfully');
      resetAndClose();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update password'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      title="Update Password"
      subtitle="Keep your StorePlus account secure with a strong password."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
          label="Current Password"
          name="currentPassword"
          type="password"
          required
          value={currentPassword}
          onChange={(e) => {
            setCurrentPassword(e.target.value);
            setErrors((prev) => ({ ...prev, currentPassword: '' }));
          }}
          error={errors.currentPassword}
          placeholder="Enter current password"
        />

        <FormField
          label="New Password"
          name="newPassword"
          type="password"
          required
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            setErrors((prev) => ({ ...prev, newPassword: '' }));
          }}
          error={errors.newPassword}
          placeholder="8-16 chars, 1 uppercase, 1 special"
        />

        <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1.5">
          {[
            { ok: checks.length, label: '8 to 16 characters long' },
            { ok: checks.uppercase, label: 'At least one uppercase letter (A-Z)' },
            { ok: checks.special, label: 'At least one special character (!@#$...)' },
          ].map((item) => (
            <div
              key={item.label}
              className={`flex items-center gap-2 ${
                item.ok ? 'text-emerald-600 font-medium' : 'text-slate-500'
              }`}
            >
              {item.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <FormField
          label="Confirm New Password"
          name="confirmPassword"
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            setErrors((prev) => ({ ...prev, confirmPassword: '' }));
          }}
          error={errors.confirmPassword}
          placeholder="Re-enter new password"
        />

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={resetAndClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="brand-gradient rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? 'Updating...' : 'Save Password'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
