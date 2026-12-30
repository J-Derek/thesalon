import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Calendar,
  Scissors,
  Image as ImageIcon,
  Handshake,
  LogOut,
  Plus,
  Trash2,
  MessageCircle,
  Upload,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import SEO from '../components/SEO';
import { useAuth } from '../context/authContext';
import { useSalonData } from '../context/salonDataContext';
import { buildWhatsAppUrl, formatServicePrice } from '../config/salonConfig';
import { listBookings, updateBookingStatus } from '../services/bookingsRepository';
import { saveService, deleteService, listServices } from '../services/servicesRepository';
import { listGallery, uploadGalleryImage, deleteGalleryItem } from '../services/galleryRepository';
import {
  listPartnerInquiries,
  updatePartnerInquiryStatus,
} from '../services/partnersRepository';

const BOOKING_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];
const INQUIRY_STATUSES = ['new', 'contacted', 'active', 'archived'];

const TABS = [
  { id: 'bookings', label: 'Bookings', icon: Calendar },
  { id: 'services', label: 'Services & Pricing', icon: Scissors },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'inquiries', label: 'Partner Inquiries', icon: Handshake },
];

const Admin = () => {
  const { user, isAdmin, loading, envMode, signInWithEmail, signInWithGoogle, signInDemoAdmin, logout } =
    useAuth();
  const { config, refreshSalonData } = useSalonData();

  const [tab, setTab] = useState('bookings');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [services, setServices] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Service editor state
  const [editingService, setEditingService] = useState({
    id: '',
    name: '',
    category: 'hair',
    priceKes: 1200,
    durationMins: 45,
    ageRange: 'Age 3+',
    badge: '',
    description: '',
    featured: false,
    active: true,
    sortOrder: 9,
  });

  // Gallery upload state
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadCategory, setUploadCategory] = useState('interior');
  const [uploading, setUploading] = useState(false);

  const loadAll = useCallback(async () => {
    setErrorMsg('');
    try {
      const [bRows, sRows, gRows, iRows] = await Promise.all([
        listBookings({ status: 'all' }),
        listServices({ includeInactive: true }),
        listGallery(),
        listPartnerInquiries(),
      ]);
      setBookings(bRows);
      setServices(sRows);
      setGallery(gRows);
      setInquiries(iRows);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to load staff data.');
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) return undefined;
    let active = true;
    Promise.all([
      listBookings({ status: 'all' }),
      listServices({ includeInactive: true }),
      listGallery(),
      listPartnerInquiries(),
    ])
      .then(([bRows, sRows, gRows, iRows]) => {
        if (!active) return;
        setBookings(bRows);
        setServices(sRows);
        setGallery(gRows);
        setInquiries(iRows);
      })
      .catch((err) => {
        if (active) setErrorMsg(err?.message || 'Failed to load staff data.');
      });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const flashFeedback = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      await signInWithEmail(loginEmail, loginPassword);
    } catch (err) {
      setLoginError(err?.message || 'Sign-in failed.');
    }
  };

  const handleBookingStatus = async (id, nextStatus) => {
    try {
      await updateBookingStatus(id, nextStatus);
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b)));
      flashFeedback(`Booking marked as ${nextStatus}.`);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not update booking.');
    }
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!editingService.name.trim()) {
      setErrorMsg('Service name is required.');
      return;
    }
    try {
      const saved = await saveService(editingService);
      setServices((prev) => {
        const idx = prev.findIndex((s) => s.id === saved.id);
        const next = idx >= 0 ? prev.map((s) => (s.id === saved.id ? saved : s)) : [...prev, saved];
        return next.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
      });
      await refreshSalonData();
      setEditingService({
        id: '',
        name: '',
        category: 'hair',
        priceKes: 1200,
        durationMins: 45,
        ageRange: 'Age 3+',
        badge: '',
        description: '',
        featured: false,
        active: true,
        sortOrder: services.length + 1,
      });
      flashFeedback(`Saved "${saved.name}".`);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not save service.');
    }
  };

  const handleDeleteService = async (svc) => {
    try {
      await deleteService(svc.id);
      setServices((prev) => prev.filter((s) => s.id !== svc.id));
      await refreshSalonData();
      flashFeedback(`Removed "${svc.name}".`);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not delete service.');
    }
  };

  const handleGalleryUpload = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!uploadFile) {
      setErrorMsg('Select a JPEG, PNG, or WebP image (max 5 MB).');
      return;
    }
    setUploading(true);
    try {
      const created = await uploadGalleryImage(uploadFile, {
        caption: uploadCaption || 'Minnie Miss Spa & Salon',
        alt: uploadCaption || 'Minnie Miss Spa & Salon photo',
        category: uploadCategory,
        order: 0,
      });
      setGallery((prev) => [created, ...prev]);
      setUploadFile(null);
      setUploadCaption('');
      flashFeedback('Photo uploaded to gallery.');
    } catch (err) {
      setErrorMsg(err?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleGalleryDelete = async (item) => {
    try {
      await deleteGalleryItem(item);
      setGallery((prev) => prev.filter((g) => g.id !== item.id));
      flashFeedback('Gallery photo removed.');
    } catch (err) {
      setErrorMsg(err?.message || 'Could not delete photo.');
    }
  };

  const handleInquiryStatus = async (id, nextStatus) => {
    try {
      await updatePartnerInquiryStatus(id, nextStatus);
      setInquiries((prev) => prev.map((inq) => (inq.id === id ? { ...inq, status: nextStatus } : inq)));
      flashFeedback(`Inquiry updated to ${nextStatus}.`);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not update inquiry.');
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.trim().toLowerCase();
    return (
      String(b.bookingRef || '').toLowerCase().includes(q) ||
      String(b.parentName || '').toLowerCase().includes(q) ||
      String(b.childName || '').toLowerCase().includes(q) ||
      String(b.serviceName || '').toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div className="min-h-[75vh] pt-36 text-center text-muted font-body">
        Checking staff access...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen pt-28 pb-20 bg-bg flex items-center justify-center px-5"
      >
        <SEO
          title="Staff Portal"
          description="Protected Minnie Miss Spa & Salon staff dashboard."
          path="/admin"
          noIndex
        />
        <div className="max-w-md w-full card-editorial p-8 sm:p-10 space-y-6">
          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary-soft text-primary flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-heading font-bold text-text">Staff Portal</h1>
            <p className="text-sm text-muted mt-2">
              Manage appointments, KES menu pricing, gallery photos, and partner inquiries.
            </p>
          </div>

          {user && !isAdmin && (
            <div role="alert" className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
              Signed in as <strong>{user.email}</strong>, which does not have the{' '}
              <code>admin</code> claim yet. Run <code>scripts/set-admin.mjs</code> or sign out.
              <button
                type="button"
                onClick={logout}
                className="block mt-2 font-semibold underline cursor-pointer"
              >
                Sign out
              </button>
            </div>
          )}

          {envMode === 'whatsapp-only' && (
            <p className="p-4 rounded-2xl bg-bg-tint border border-border text-sm text-muted text-center">
              Staff sign-in is not connected yet. Follow CONNECT_KEYS.md to switch it on.
            </p>
          )}

          {envMode === 'local-fallback' && (
            <div className="p-4 rounded-2xl bg-bg-tint border border-border space-y-3 text-center">
              <p className="text-xs text-muted leading-relaxed">
                Local development with demo data. This never appears on the public site.
              </p>
              <button
                type="button"
                onClick={() => signInDemoAdmin()}
                className="btn-primary w-full text-sm"
              >
                Enter Local Demo Admin
              </button>
            </div>
          )}

          {envMode !== 'whatsapp-only' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label htmlFor="adminEmail" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                Staff Email
              </label>
              <input
                id="adminEmail"
                type="email"
                className="field-input"
                placeholder="staff@minniemisssalon.co.ke"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="adminPassword" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                Password
              </label>
              <input
                id="adminPassword"
                type="password"
                className="field-input"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>
            {loginError && (
              <p role="alert" className="text-xs text-rose-700 font-medium">
                {loginError}
              </p>
            )}
            <button type="submit" className="btn-outline w-full text-sm">
              Sign In with Email
            </button>
            {envMode === 'firebase' && (
              <button
                type="button"
                onClick={() => signInWithGoogle().catch((e) => setLoginError(e.message))}
                className="btn-ghost w-full text-sm"
              >
                Continue with Google
              </button>
            )}
          </form>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen pt-28 pb-20 bg-bg"
    >
      <SEO
        title="Staff Dashboard"
        description="Minnie Miss Spa & Salon staff management console."
        path="/admin"
        noIndex
      />

      <div className="max-w-6xl mx-auto px-5 sm:px-6 space-y-6">
        {/* Header */}
        <div className="card-editorial p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              {envMode === 'firebase' ? 'Live Firebase' : `Mode: ${envMode}`}
            </p>
            <h1 className="text-3xl font-heading font-bold text-text">Staff Dashboard</h1>
            <p className="text-xs text-muted mt-1">{user?.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={loadAll} className="btn-outline !py-2 !px-4 !text-xs">
              Refresh
            </button>
            <button type="button" onClick={logout} className="btn-ghost !text-xs">
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Status Toasts */}
        {feedback && (
          <div
            role="status"
            className="flex items-center gap-2 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            {feedback}
          </div>
        )}
        {errorMsg && (
          <div
            role="alert"
            className="flex items-center gap-2 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            {errorMsg}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Staff dashboard sections">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-surface border border-border text-text hover:bg-bg-tint'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Bookings Tab */}
        {tab === 'bookings' && (
          <div className="card-editorial p-6 space-y-5">
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <input
                type="search"
                aria-label="Search bookings"
                placeholder="Search by ref, parent, child, or service..."
                className="field-input sm:max-w-sm !py-2.5 !text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <select
                aria-label="Filter bookings by status"
                className="field-input sm:w-48 !py-2.5 !text-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All statuses ({bookings.length})</option>
                {BOOKING_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {filteredBookings.length === 0 ? (
              <p className="text-sm text-muted py-10 text-center">No matching bookings found.</p>
            ) : (
              <div>
                <p className="sm:hidden text-xs text-muted mb-2 font-medium">
                  Swipe horizontally to view all columns &rarr;
                </p>
                <div className="overflow-x-auto">
                <table className="w-full text-left text-sm min-w-[700px]">
                  <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
                    <tr>
                      <th className="py-3 pr-4">Ref</th>
                      <th className="py-3 pr-4">Client &amp; Child</th>
                      <th className="py-3 pr-4">Service</th>
                      <th className="py-3 pr-4">When</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {filteredBookings.map((b) => (
                      <tr key={b.id}>
                        <td className="py-4 pr-4 font-mono text-xs font-semibold text-primary">
                          {b.bookingRef}
                        </td>
                        <td className="py-4 pr-4">
                          <strong className="text-text block">{b.parentName}</strong>
                          <span className="text-xs text-muted">
                            {b.childName} (age {b.childAge}) · {b.phone}
                          </span>
                        </td>
                        <td className="py-4 pr-4">
                          <span className="text-text font-medium block">{b.serviceName}</span>
                          <span className="text-xs text-muted tabular-nums">
                            {formatServicePrice(b)} · {b.paymentStatus.replaceAll('_', ' ')}
                          </span>
                        </td>
                        <td className="py-4 pr-4 tabular-nums text-xs text-text">
                          {b.preferredDate}
                          <span className="block text-muted">{b.preferredTime}</span>
                        </td>
                        <td className="py-4 pr-4">
                          <select
                            aria-label={`Status for booking ${b.bookingRef}`}
                            value={b.status}
                            onChange={(e) => handleBookingStatus(b.id, e.target.value)}
                            className="px-3 py-1.5 rounded-xl border border-border bg-bg text-xs font-semibold capitalize"
                          >
                            {BOOKING_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-4">
                          <a
                            href={buildWhatsAppUrl(
                              `Hi ${b.parentName}, this is ${config.shortName} regarding ${b.childName}'s booking ${b.bookingRef} (${b.serviceName} on ${b.preferredDate} at ${b.preferredTime}).`,
                              b.phone,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-whatsapp text-xs font-semibold hover:bg-emerald-100"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            WhatsApp
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Services Tab */}
        {tab === 'services' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSaveService} className="lg:col-span-5 card-editorial p-6 space-y-4">
              <h2 className="text-xl font-heading font-bold text-text flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary" aria-hidden="true" />
                {editingService.id ? 'Edit Service' : 'Add Service'}
              </h2>
              <div>
                <label htmlFor="svcName" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">
                  Name *
                </label>
                <input
                  id="svcName"
                  type="text"
                  className="field-input !py-2.5 !text-sm"
                  value={editingService.name}
                  onChange={(e) => setEditingService((s) => ({ ...s, name: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="svcCategory" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">
                    Category
                  </label>
                  <select
                    id="svcCategory"
                    className="field-input !py-2.5 !text-sm"
                    value={editingService.category}
                    onChange={(e) => setEditingService((s) => ({ ...s, category: e.target.value }))}
                  >
                    <option value="hair">Hair</option>
                    <option value="nails">Nails</option>
                    <option value="spa">Spa</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="svcPrice" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">
                    Price in KSh (blank = on request)
                  </label>
                  <input
                    id="svcPrice"
                    type="number"
                    min="0"
                    className="field-input !py-2.5 !text-sm tabular-nums"
                    value={editingService.priceKes ?? ''}
                    onChange={(e) =>
                      setEditingService((s) => ({
                        ...s,
                        priceKes: e.target.value === '' ? null : Number(e.target.value),
                      }))
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="svcDuration" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">
                    Duration (mins)
                  </label>
                  <input
                    id="svcDuration"
                    type="number"
                    min="10"
                    className="field-input !py-2.5 !text-sm tabular-nums"
                    value={editingService.durationMins}
                    onChange={(e) =>
                      setEditingService((s) => ({ ...s, durationMins: Number(e.target.value) }))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="svcAge" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">
                    Age Range
                  </label>
                  <input
                    id="svcAge"
                    type="text"
                    className="field-input !py-2.5 !text-sm"
                    value={editingService.ageRange}
                    onChange={(e) => setEditingService((s) => ({ ...s, ageRange: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="svcDesc" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">
                  Description
                </label>
                <textarea
                  id="svcDesc"
                  rows="2"
                  className="field-input !py-2.5 !text-sm resize-none"
                  value={editingService.description}
                  onChange={(e) => setEditingService((s) => ({ ...s, description: e.target.value }))}
                />
              </div>
              <div className="flex items-center gap-5 text-sm">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingService.featured}
                    onChange={(e) => setEditingService((s) => ({ ...s, featured: e.target.checked }))}
                    className="accent-primary"
                  />
                  Featured on Home
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingService.active}
                    onChange={(e) => setEditingService((s) => ({ ...s, active: e.target.checked }))}
                    className="accent-primary"
                  />
                  Active
                </label>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary flex-1 text-sm">
                  Save Service
                </button>
                {editingService.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditingService({
                        id: '',
                        name: '',
                        category: 'hair',
                        priceKes: 1200,
                        durationMins: 45,
                        ageRange: 'Age 3+',
                        badge: '',
                        description: '',
                        featured: false,
                        active: true,
                        sortOrder: services.length + 1,
                      })
                    }
                    className="btn-ghost text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 card-editorial p-6 divide-y divide-border/70">
              {services.map((svc) => (
                <div key={svc.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-text">{svc.name}</strong>
                      {!svc.active && (
                        <span className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          Hidden
                        </span>
                      )}
                      {svc.featured && (
                        <span className="text-[11px] bg-primary-soft text-primary px-2 py-0.5 rounded-full font-semibold">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted tabular-nums mt-0.5">
                      {formatServicePrice(svc)} · {svc.durationMins} mins · {svc.ageRange}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingService({ ...svc })}
                      className="btn-outline !py-1.5 !px-3.5 !text-xs !min-h-[36px]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteService(svc)}
                      aria-label={`Delete ${svc.name}`}
                      className="w-9 h-9 rounded-full bg-rose-50 text-rose-700 hover:bg-rose-100 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Gallery Tab */}
        {tab === 'gallery' && (
          <div className="space-y-6">
            <form onSubmit={handleGalleryUpload} className="card-editorial p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
              <div className="sm:col-span-4">
                <label htmlFor="galleryFile" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                  Photo (JPEG / PNG / WebP, max 5 MB)
                </label>
                <input
                  id="galleryFile"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-muted file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary-soft file:text-primary hover:file:bg-border cursor-pointer"
                />
              </div>
              <div className="sm:col-span-4">
                <label htmlFor="galleryCaption" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                  Caption
                </label>
                <input
                  id="galleryCaption"
                  type="text"
                  className="field-input !py-2.5 !text-sm"
                  placeholder="Describe this corner or style..."
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="galleryCategory" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                  Category
                </label>
                <select
                  id="galleryCategory"
                  className="field-input !py-2.5 !text-sm"
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                >
                  <option value="interior">Interior</option>
                  <option value="styling">Styling</option>
                  <option value="nails">Nails</option>
                  <option value="details">Details</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <button type="submit" disabled={uploading} className="btn-primary w-full text-sm !py-2.5">
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </form>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {gallery.map((item) => (
                <div key={item.id} className="card-editorial overflow-hidden flex flex-col">
                  <div className="aspect-[4/3] bg-bg">
                    <img src={item.url} alt={item.alt} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-3.5 flex items-start justify-between gap-2">
                    <p className="text-xs text-text line-clamp-2">{item.caption}</p>
                    {!item.builtIn && <button
                      type="button"
                      onClick={() => handleGalleryDelete(item)}
                      aria-label={`Remove ${item.caption}`}
                      className="text-rose-700 hover:bg-rose-50 p-1.5 rounded-full shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Partner Inquiries Tab */}
        {tab === 'inquiries' && (
          <div className="card-editorial p-6 space-y-4">
            {inquiries.length === 0 ? (
              <p className="text-sm text-muted text-center py-8">No partner inquiries yet.</p>
            ) : (
              <div className="divide-y divide-border/70">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-lg font-heading text-text">{inq.organization}</strong>
                        <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-primary-soft text-primary">
                          {inq.partnershipType.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-muted">
                        {inq.contactName} · <a href={`mailto:${inq.email}`} className="underline">{inq.email}</a>
                        {inq.phone ? ` · ${inq.phone}` : ''}
                      </p>
                      <p className="text-sm text-text leading-relaxed pt-1">{inq.message}</p>
                    </div>
                    <select
                      aria-label={`Status for inquiry from ${inq.organization}`}
                      value={inq.status}
                      onChange={(e) => handleInquiryStatus(inq.id, e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-border bg-bg text-xs font-semibold capitalize shrink-0"
                    >
                      {INQUIRY_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Admin;
