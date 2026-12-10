import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, ArrowLeft, Building2, Shield } from 'lucide-react';
import { api } from '@/api/client';
import { Badge, Button, Card, Input, Select } from '@/components/ui/primitives';
import { PaymentStep, type PaymentDetails } from './PaymentStep';

export function RegisterSchoolPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    school_name: '',
    school_code: '',
    logo_url: '',
    principal_name: '',
    admin_name: '',
    email: '',
    mobile: '',
    address: '',
    country: '',
    state: '',
    city: '',
    website: '',
    student_capacity: 500,
    subscription_plan_slug: 'free_trial',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState<any>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifiedData, setVerifiedData] = useState<any>(null);
  const [step, setStep] = useState<'details' | 'payment'>('details');


  const { data: bootstrap } = useQuery({
    queryKey: ['bootstrap-status'],
    queryFn: async () => (await api.get('/auth/bootstrap-status')).data,
  });

  const selectedPlan = (bootstrap?.plans || []).find((p: any) => p.slug === form.subscription_plan_slug);
  const requiresPayment = !!selectedPlan && selectedPlan.price_monthly > 0;

  const register = async (payment?: PaymentDetails) => {
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/register-school', {
        ...form,
        student_capacity: Number(form.student_capacity),
        payment,
      });
      setRegistered(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed. Please review your details.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (requiresPayment) {
      setError('');
      setStep('payment');
      return;
    }
    register();
  };

  const handleVerifyNow = async () => {
    if (!registered?.verification_token) return;
    setVerifying(true);
    try {
      const { data } = await api.post('/auth/verify-school', { token: registered.verification_token });
      setVerifiedData(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/login" className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4" /> Back to Sign In
          </Link>
          <div className="flex items-center gap-2">
            <img src="/logo-icon.png" alt="EduCorner" className="h-7 w-7 object-contain" />
            <span className="font-extrabold text-slate-900">EduCorner SaaS</span>
          </div>
        </div>

        {verifiedData ? (
          <Card className="p-8 text-center space-y-4">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">Workspace Activated!</h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Your school workspace is active and isolated. Sign in using your official admin email:
            </p>
            <div className="inline-block rounded-xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-900">
              {verifiedData.official_admin_email}
            </div>
            <div className="pt-2">
              <Button onClick={() => navigate('/login')}>Proceed to Sign In</Button>
            </div>
          </Card>
        ) : registered ? (
          <Card className="p-8 space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">School Registered — Verification Required</h2>
                <p className="text-xs text-slate-500">School ID: {registered.school_id}</p>
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5 text-sm">
              <p><b>School Code:</b> {registered.school_code}</p>
              <p><b>Official Admin Email:</b> {registered.official_admin_email}</p>
              {registered.receipt_number && <p><b>Payment Receipt:</b> {registered.receipt_number} <Badge tone="green">Paid</Badge></p>}
              <p><b>Status:</b> <Badge tone="amber">{registered.status}</Badge></p>
            </div>
            {registered.verification_token ? (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 space-y-3">
                <p className="text-xs text-blue-900">
                  SMTP mail relay is not configured on this server; verify your school email directly using the issued verification token below to activate your workspace:
                </p>
                <Button onClick={handleVerifyNow} disabled={verifying}>
                  {verifying ? 'Activating Workspace...' : 'Verify Email & Activate School Workspace'}
                </Button>
              </div>
            ) : (
              <p className="text-sm text-slate-600">
                A verification link has been sent to your registered email address. Click the link in your inbox to activate your workspace.
              </p>
            )}
          </Card>
        ) : step === 'payment' && requiresPayment ? (
          <PaymentStep
            plan={selectedPlan}
            schoolName={form.school_name}
            submitting={submitting}
            error={error}
            onBack={() => {
              setError('');
              setStep('details');
            }}
            onPay={register}
          />
        ) : (
          <Card className="p-7 sm:p-9">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-11 w-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">Register Your School on EduCorner</h1>
                <p className="text-xs text-slate-500">Provision an isolated campus tenant with dedicated school emails & analytics</p>
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-school-name" className="block text-xs font-semibold text-slate-700 mb-1">School Name *</label>
                  <Input id="reg-school-name" required value={form.school_name} onChange={(e) => setForm({ ...form, school_name: e.target.value })} placeholder="Green Valley International School" />
                </div>
                <div>
                  <label htmlFor="reg-unique-school-code" className="block text-xs font-semibold text-slate-700 mb-1">Unique School Code *</label>
                  <Input id="reg-unique-school-code" required value={form.school_code} onChange={(e) => setForm({ ...form, school_code: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '') })} placeholder="greenvalley" />
                  <p className="text-[11px] text-slate-400 mt-1">Emails will be provisioned as user@{form.school_code || 'code'}.educorner.app</p>
                </div>
                <div>
                  <label htmlFor="reg-principal-name" className="block text-xs font-semibold text-slate-700 mb-1">Principal Name *</label>
                  <Input id="reg-principal-name" required value={form.principal_name} onChange={(e) => setForm({ ...form, principal_name: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="reg-administrator-name" className="block text-xs font-semibold text-slate-700 mb-1">Administrator Name *</label>
                  <Input id="reg-administrator-name" required value={form.admin_name} onChange={(e) => setForm({ ...form, admin_name: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="reg-official-contact-email" className="block text-xs font-semibold text-slate-700 mb-1">Official Contact Email *</label>
                  <Input id="reg-official-contact-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="reg-mobile-number" className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number *</label>
                  <Input id="reg-mobile-number" required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="reg-campus-address" className="block text-xs font-semibold text-slate-700 mb-1">Campus Address *</label>
                  <Input id="reg-campus-address" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="reg-country" className="block text-xs font-semibold text-slate-700 mb-1">Country *</label>
                  <Input id="reg-country" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="reg-state-province" className="block text-xs font-semibold text-slate-700 mb-1">State / Province *</label>
                  <Input id="reg-state-province" required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="reg-city" className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
                  <Input id="reg-city" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="reg-website" className="block text-xs font-semibold text-slate-700 mb-1">Website (Optional)</label>
                  <Input id="reg-website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://greenvalleyschool.edu" />
                </div>
                <div>
                  <label htmlFor="reg-school-logo-url" className="block text-xs font-semibold text-slate-700 mb-1">School Logo URL (Optional)</label>
                  <Input id="reg-school-logo-url" value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} placeholder="https://..." />
                </div>
                <div>
                  <label htmlFor="reg-student-capacity" className="block text-xs font-semibold text-slate-700 mb-1">Student Capacity *</label>
                  <Input id="reg-student-capacity" type="number" min={10} required value={form.student_capacity} onChange={(e) => setForm({ ...form, student_capacity: Number(e.target.value) })} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">Subscription Plan *</label>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {(bootstrap?.plans || []).map((p: any) => (
                    <button
                      type="button"
                      key={p.slug}
                      onClick={() => setForm({ ...form, subscription_plan_slug: p.slug })}
                      className={`text-left rounded-xl border p-3.5 transition ${
                        form.subscription_plan_slug === p.slug
                          ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-900">{p.name}</p>
                      <p className="text-xs font-semibold text-blue-700 mt-0.5">
                        {p.price_monthly === 0 ? 'Free' : `$${p.price_monthly}/mo`}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">Up to {p.max_students} students</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="reg-administrator-password" className="block text-xs font-semibold text-slate-700 mb-1">Administrator Password (min 8 characters) *</label>
                <Input id="reg-administrator-password" type="password" minLength={8} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting ? 'Provisioning Isolated School Workspace...' : requiresPayment ? 'Continue to Payment' : 'Create School Workspace'}
              </Button>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
}
