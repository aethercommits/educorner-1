import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Building2, UserX } from 'lucide-react';
import { api } from '@/api/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button, Card, Input, Modal } from '@/components/ui/primitives';

type Action = 'account' | 'school' | null;

export function DangerZone() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [action, setAction] = useState<Action>(null);
  const [password, setPassword] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const isSchoolAdmin = user?.role === 'school_admin';
  const schoolCode = user?.school?.school_code || '';

  const close = () => {
    setAction(null);
    setPassword('');
    setConfirmCode('');
    setError('');
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setPending(true);
    try {
      if (action === 'account') {
        await api.post('/account/delete', { password });
      } else {
        await api.post('/school/delete', { password, confirm_code: confirmCode });
      }
      logout();
      navigate('/login', { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Something went wrong. Please try again.');
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Card className="border-red-200 p-5">
        <h2 className="flex items-center gap-2 text-sm font-bold text-red-700">
          <AlertTriangle className="h-4 w-4" /> Danger Zone
        </h2>
        <p className="mt-1 text-xs text-slate-500">These actions are permanent and cannot be undone.</p>

        <div className="mt-4 flex flex-col divide-y divide-slate-100">
          <div className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900">Delete my account</p>
              <p className="text-xs text-slate-500">Permanently remove your login ({user?.email}) from this school.</p>
            </div>
            <Button variant="outline" className="border-red-200 text-red-700 hover:bg-red-50" onClick={() => setAction('account')}>
              <UserX className="h-4 w-4" /> Delete Account
            </Button>
          </div>

          {isSchoolAdmin && (
            <div className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">Remove this school</p>
                <p className="text-xs text-slate-500">Deletes the school workspace with all users, students, records and payments.</p>
              </div>
              <Button variant="danger" onClick={() => setAction('school')}>
                <Building2 className="h-4 w-4" /> Remove School
              </Button>
            </div>
          )}
        </div>
      </Card>

      <Modal open={action !== null} onClose={close} title={action === 'school' ? 'Remove School Permanently' : 'Delete Your Account'} maxWidth="max-w-md">
        <form onSubmit={handleConfirm} className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-slate-600">
            {action === 'school'
              ? `This will permanently delete ${user?.school?.name || 'your school'} and every account and record inside it.`
              : 'Your account will be permanently deleted and you will be signed out.'}
          </p>

          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {action === 'school' && (
            <div>
              <label htmlFor="confirm-code" className="mb-1 block text-xs font-semibold text-slate-700">
                Type the school code <span className="font-mono font-bold text-slate-900">{schoolCode}</span> to confirm
              </label>
              <Input id="confirm-code" required autoComplete="off" value={confirmCode} onChange={(e) => setConfirmCode(e.target.value)} />
            </div>
          )}

          <div>
            <label htmlFor="confirm-password" className="mb-1 block text-xs font-semibold text-slate-700">Your password</label>
            <Input id="confirm-password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={close}>Cancel</Button>
            <Button
              type="submit"
              variant="danger"
              disabled={pending || !password || (action === 'school' && confirmCode.toLowerCase() !== schoolCode)}
            >
              {pending ? 'Deleting...' : action === 'school' ? 'Remove School' : 'Delete Account'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
