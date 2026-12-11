import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquare,
  ShieldCheck,
  Star,
  AlertTriangle,
  IndianRupee,
} from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { Job } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { StatusBadge } from '../../components/StatusBadge';
import { RatingStars } from '../../components/RatingStars';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatINR } from '../../lib/format';

export function CustomerJobDetailsPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [complaintOpen, setComplaintOpen] = useState(false);
  const [complaintSubject, setComplaintSubject] = useState('');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [busy, setBusy] = useState(false);

  const { data: job, isLoading } = useQuery({
    queryKey: ['job-detail', id],
    queryFn: async () => {
      const res = await api.get<{ job: Job }>(`/jobs/${id}`);
      return res.data.job;
    },
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['job-detail', id] });

  const handleSelectWorker = async (appId: string) => {
    setBusy(true);
    try {
      await api.post(`/jobs/${id}/applications/${appId}/select`);
      showToast('Worker selected and booking confirmed!');
      await refresh();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleRejectWorker = async (appId: string) => {
    setBusy(true);
    try {
      await api.post(`/jobs/${id}/applications/${appId}/reject`);
      showToast('Application rejected', 'info');
      await refresh();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handlePublishDraft = async () => {
    setBusy(true);
    try {
      await api.patch(`/jobs/${id}/status`, { status: 'OPEN' });
      showToast('Job published to local workers!');
      await refresh();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCancelJob = async () => {
    setBusy(true);
    try {
      await api.patch(`/jobs/${id}/status`, { status: 'CANCELLED' });
      showToast('Job cancelled', 'info');
      await refresh();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmComplete = async () => {
    if (!job?.booking) return;
    setBusy(true);
    try {
      await api.post(`/bookings/${job.booking.id}/confirm-complete`);
      showToast('Job marked as completed! You can now leave a review.');
      await refresh();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdatePayment = async (markPaid = false) => {
    if (!job?.booking) return;
    setBusy(true);
    try {
      await api.patch(`/bookings/${job.booking.id}/payment`, {
        paymentMethod,
        ...(markPaid ? { paymentStatus: 'PAID_DIRECTLY' } : {}),
      });
      showToast(markPaid ? 'Payment recorded as paid directly!' : 'Payment method updated');
      await refresh();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job?.booking) return;
    setBusy(true);
    try {
      await api.post('/reviews', {
        bookingId: job.booking.id,
        rating,
        comment: reviewComment,
      });
      showToast('Thank you for your review!');
      await refresh();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/complaints', {
        bookingId: job?.booking?.id,
        subject: complaintSubject,
        description: complaintDesc,
      });
      showToast('Complaint submitted to our support team.');
      setComplaintOpen(false);
      setComplaintSubject('');
      setComplaintDesc('');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  if (isLoading || !job) return <LoadingSpinner />;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="kc-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase text-[#2878E5]">{job.category.name}</span>
            <StatusBadge status={job.status} />
            <StatusBadge status={job.urgency} />
          </div>
          <div className="flex gap-2">
            {job.status === 'DRAFT' && (
              <button onClick={handlePublishDraft} disabled={busy} className="kc-btn-secondary text-xs">
                Publish Now
              </button>
            )}
            {!['COMPLETED', 'CANCELLED'].includes(job.status) && (
              <button onClick={handleCancelJob} disabled={busy} className="kc-btn-outline text-xs text-rose-600">
                Cancel Job
              </button>
            )}
          </div>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold text-[#142B4A]">{job.title}</h1>
        <p className="mt-2 text-sm text-slate-600 whitespace-pre-line">{job.description}</p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 text-sm text-slate-700 bg-[#F7F9FC] rounded-xl p-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#2878E5]" />
            <span>{job.fullAddress || `${job.area}, ${job.city} - ${job.pincode}`}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#2878E5]" />
            <span>{formatDate(job.preferredDate)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#2878E5]" />
            <span>{job.preferredTime}</span>
          </div>
          <div className="flex items-center gap-2 font-bold text-emerald-700">
            <IndianRupee className="h-4 w-4" />
            <span>
              Budget: {formatINR(job.budgetMin)} – {formatINR(job.budgetMax)}
            </span>
          </div>
        </div>

        {job.additionalInstructions && (
          <p className="mt-3 text-xs text-slate-500">
            <strong>Instructions:</strong> {job.additionalInstructions}
          </p>
        )}
      </div>

      {/* Confirmed Booking Section */}
      {job.booking && (
        <div className="kc-card p-6 space-y-5 border-l-4 border-l-[#2878E5]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#142B4A]">Confirmed Booking</h2>
              <p className="text-sm text-slate-600">
                Assigned Worker: <strong>{job.booking.worker?.user.name}</strong> • Mobile:{' '}
                <strong>{job.booking.worker?.user.mobile}</strong>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={job.booking.status} />
              <Link
                to={`/customer/messages?booking=${job.booking.id}`}
                className="kc-btn-secondary text-xs"
              >
                <MessageSquare className="h-4 w-4" /> Chat with Worker
              </Link>
            </div>
          </div>

          {/* Payment Agreement */}
          {job.booking.payment && (
            <div className="rounded-xl bg-[#F7F9FC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Direct Payment Details</p>
                <p className="text-sm font-bold text-[#142B4A] mt-0.5">
                  Agreed Amount: {formatINR(job.booking.payment.finalAgreedAmount)} • Status:{' '}
                  <span className="text-emerald-700">{job.booking.payment.paymentStatus}</span>
                </p>
                <p className="text-xs text-slate-500">
                  Direct settlement between customer & worker (Razorpay integration ready for future release).
                </p>
              </div>
              {job.booking.payment.paymentStatus !== 'PAID_DIRECTLY' && (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="kc-input w-auto py-1.5 text-xs"
                  >
                    <option value="CASH">Cash</option>
                    <option value="UPI_DIRECT">UPI Direct</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                  <button
                    onClick={() => handleUpdatePayment(true)}
                    disabled={busy}
                    className="kc-btn-primary py-1.5 px-3 text-xs"
                  >
                    Mark Paid Directly
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setComplaintOpen(!complaintOpen)}
              className="text-xs font-semibold text-rose-600 inline-flex items-center gap-1 hover:underline"
            >
              <AlertTriangle className="h-3.5 w-3.5" /> Report Issue / Raise Complaint
            </button>

            {['CONFIRMED', 'IN_PROGRESS'].includes(job.booking.status) && (
              <button
                onClick={handleConfirmComplete}
                disabled={busy}
                className="kc-btn-primary bg-emerald-600 hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" /> Confirm Job Completed
              </button>
            )}
          </div>

          {complaintOpen && (
            <form onSubmit={handleSubmitComplaint} className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 space-y-3">
              <h3 className="text-sm font-bold text-rose-900">Submit a Complaint</h3>
              <input
                required
                value={complaintSubject}
                onChange={(e) => setComplaintSubject(e.target.value)}
                placeholder="Subject (e.g., Delayed arrival or incomplete work)"
                className="kc-input"
              />
              <textarea
                required
                rows={3}
                value={complaintDesc}
                onChange={(e) => setComplaintDesc(e.target.value)}
                placeholder="Describe what happened..."
                className="kc-input"
              />
              <button type="submit" disabled={busy} className="kc-btn-primary bg-rose-600 hover:bg-rose-700 text-xs">
                Submit Complaint
              </button>
            </form>
          )}

          {/* Review Section */}
          {job.booking.status === 'COMPLETED' && (
            <div className="border-t border-slate-200 pt-5">
              {job.booking.review ? (
                <div className="rounded-xl bg-emerald-50 p-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-emerald-900">Your Review:</span>
                    <RatingStars rating={job.booking.review.rating} />
                  </div>
                  <p className="mt-1 text-sm text-emerald-800">{job.booking.review.comment}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-3">
                  <h3 className="text-sm font-bold text-[#142B4A] flex items-center gap-1.5">
                    <Star className="h-4 w-4 text-[#F59E0B]" /> Rate & Review {job.booking.worker?.user.name}
                  </h3>
                  <RatingStars rating={rating} size="lg" interactive onChange={setRating} />
                  <textarea
                    required
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience with punctuality, quality, and pricing..."
                    className="kc-input"
                  />
                  <button type="submit" disabled={busy} className="kc-btn-primary text-xs">
                    Submit Review
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {/* Worker Applications */}
      {!job.booking && (
        <div className="kc-card p-6">
          <h2 className="text-lg font-bold text-[#142B4A] mb-4">
            Worker Applications ({job.applications?.length ?? 0})
          </h2>
          {job.applications && job.applications.length > 0 ? (
            <div className="space-y-3">
              {job.applications.map((app) => (
                <div key={app.id} className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#142B4A]">{app.worker?.user?.name}</span>
                      {app.worker?.verificationStatus === 'VERIFIED' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                          <ShieldCheck className="h-3 w-3" /> Verified
                        </span>
                      )}
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Rating: {app.worker?.averageRating?.toFixed(1) ?? '0.0'} ★ • Experience:{' '}
                      {app.worker?.experienceYears ?? 0} yrs
                    </p>
                    <p className="mt-2 text-sm text-slate-700">{app.coverMessage}</p>
                  </div>
                  <div className="text-left sm:text-right shrink-0 space-y-2">
                    <p className="text-lg font-extrabold text-emerald-700">
                      Quote: {formatINR(app.proposedAmount)}
                    </p>
                    {app.status === 'PENDING' && (
                      <div className="flex gap-2 sm:justify-end">
                        <button
                          onClick={() => handleSelectWorker(app.id)}
                          disabled={busy}
                          className="kc-btn-primary py-1.5 px-3 text-xs"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Select & Confirm
                        </button>
                        <button
                          onClick={() => handleRejectWorker(app.id)}
                          disabled={busy}
                          className="kc-btn-outline py-1.5 px-3 text-xs text-rose-600"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-6 text-center">
              No worker applications yet. Local workers in {job.city} ({job.pincode}) can now discover and apply for this job.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
