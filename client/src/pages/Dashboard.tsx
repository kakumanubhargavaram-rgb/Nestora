import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import ErrorMsg from '../components/ErrorMsg';

interface Property {
  _id: string;
  title: string;
  listingType: string;
  price: number;
  city: string;
  locality: string;
  images: string[];
  createdAt: string;
}

interface Appointment {
  _id: string;
  property: { _id: string; title: string; city: string; images: string[] } | null;
  viewingDate: string;
  viewingTime: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
  visitorName: string;
}

interface PropertyAppointment {
  _id: string;
  visitorName: string;
  visitorEmail: string;
  visitorPhone: string;
  viewingDate: string;
  viewingTime: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
  message?: string;
}

type Tab = 'listings' | 'appointments';

const FALLBACK = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=200';

const formatPrice = (price: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

const badgeClass = (status: string) =>
  status === 'Confirmed' ? 'badge badge-confirmed' : status === 'Cancelled' ? 'badge badge-cancelled' : 'badge badge-pending';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('listings');

  const [listings, setListings] = useState<Property[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [propertyAppointments, setPropertyAppointments] = useState<{ property: Property; appts: PropertyAppointment[] }[]>([]);

  const [loadingListings, setLoadingListings] = useState(true);
  const [loadingAppts, setLoadingAppts] = useState(true);
  const [listingError, setListingError] = useState('');
  const [apptError, setApptError] = useState('');

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const { data } = await api.get('/properties/my/listings');
        setListings(data.properties);

        // Fetch appointments for each of my listings
        const apptResults = await Promise.allSettled(
          data.properties.map((p: Property) =>
            api.get(`/appointments/property/${p._id}`).then(r => ({ property: p, appts: r.data.appointments }))
          )
        );
        const filled = apptResults
          .filter(r => r.status === 'fulfilled')
          .map(r => (r as PromiseFulfilledResult<{ property: Property; appts: PropertyAppointment[] }>).value);
        setPropertyAppointments(filled);
      } catch {
        setListingError('Could not load your listings');
      } finally {
        setLoadingListings(false);
      }
    };

    const fetchAppts = async () => {
      try {
        const { data } = await api.get('/appointments/my');
        setAppointments(data.appointments);
      } catch {
        setApptError('Could not load your appointments');
      } finally {
        setLoadingAppts(false);
      }
    };

    fetchListings();
    fetchAppts();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this property?')) return;
    try {
      await api.delete(`/properties/${id}`);
      setListings(prev => prev.filter(p => p._id !== id));
    } catch {
      alert('Could not delete property');
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this appointment?')) return;
    try {
      await api.patch(`/appointments/${id}/cancel`);
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status: 'Cancelled' } : a));
    } catch {
      alert('Could not cancel appointment');
    }
  };

  const handleUpdateStatus = async (apptId: string, status: string, propIdx: number, apptIdx: number) => {
    try {
      await api.patch(`/appointments/${apptId}/status`, { status });
      setPropertyAppointments(prev => {
        const updated = [...prev];
        updated[propIdx] = {
          ...updated[propIdx],
          appts: updated[propIdx].appts.map((a, i) => i === apptIdx ? { ...a, status: status as 'Pending' | 'Confirmed' | 'Cancelled' } : a),
        };
        return updated;
      });
    } catch {
      alert('Could not update status');
    }
  };

  return (
    <div className="container page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: '0.25rem' }}>Dashboard</h1>
          <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user?.name}</p>
        </div>
        <Link to="/properties/new" className="btn btn-primary">+ List a Property</Link>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid var(--border)', marginBottom: '1.5rem' }}>
        {(['listings', 'appointments'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: '0.65rem 1.25rem', background: 'none', border: 'none', borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent', marginBottom: -2, fontWeight: tab === t ? 600 : 400, color: tab === t ? 'var(--accent)' : 'var(--text-muted)', fontSize: '0.95rem', cursor: 'pointer' }}>
            {t === 'listings' ? 'My Listings' : 'My Appointments'}
          </button>
        ))}
      </div>

      {/* My Listings */}
      {tab === 'listings' && (
        <div>
          {loadingListings ? <Spinner /> : listingError ? <ErrorMsg message={listingError} /> : listings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '2.5rem' }}>🏠</p>
              <p style={{ marginTop: '0.75rem', fontWeight: 600 }}>You haven't listed any properties yet.</p>
              <Link to="/properties/new" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-flex' }}>+ Add your first property</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {listings.map(p => (
                <div key={p._id} className="card" style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <img src={p.images[0] || FALLBACK} alt="" style={{ width: 90, height: 70, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }} />
                  <div style={{ flex: 1, minWidth: 160 }}>
                    <p style={{ fontWeight: 600 }}>{p.title}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>📍 {p.locality}, {p.city}</p>
                    <p style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '0.95rem' }}>{formatPrice(p.price)}</p>
                  </div>
                  <span className={`badge badge-${p.listingType.toLowerCase()}`}>{p.listingType}</span>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button className="btn btn-outline btn-sm" onClick={() => navigate(`/properties/${p._id}`)}>View</button>
                    <button className="btn btn-outline btn-sm" onClick={() => navigate(`/properties/${p._id}/edit`)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Property Appointments (for owners) */}
          {propertyAppointments.filter(pa => pa.appts.length > 0).length > 0 && (
            <div style={{ marginTop: '2.5rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Viewing Requests on My Properties</h2>
              {propertyAppointments.filter(pa => pa.appts.length > 0).map((pa, pIdx) => (
                <div key={pa.property._id} style={{ marginBottom: '1.5rem' }}>
                  <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>📍 {pa.property.title}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {pa.appts.map((a, aIdx) => (
                      <div key={a._id} className="card" style={{ padding: '0.75rem 1rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
                        <div style={{ flex: 1, minWidth: 200 }}>
                          <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{a.visitorName}</p>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{a.visitorEmail} · {a.visitorPhone}</p>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{new Date(a.viewingDate).toLocaleDateString('en-IN')} at {a.viewingTime}</p>
                          {a.message && <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>"{a.message}"</p>}
                        </div>
                        <span className={badgeClass(a.status)}>{a.status}</span>
                        {a.status !== 'Cancelled' && (
                          <select
                            value={a.status}
                            onChange={e => handleUpdateStatus(a._id, e.target.value, pIdx, aIdx)}
                            style={{ padding: '0.3rem 0.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontSize: '0.8rem', fontFamily: 'inherit' }}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* My Appointments */}
      {tab === 'appointments' && (
        <div>
          {loadingAppts ? <Spinner /> : apptError ? <ErrorMsg message={apptError} /> : appointments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '2.5rem' }}>📅</p>
              <p style={{ marginTop: '0.75rem', fontWeight: 600 }}>No viewing appointments yet.</p>
              <Link to="/properties" style={{ marginTop: '1rem', display: 'inline-block' }}>Browse properties →</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {appointments.map(a => (
                <div key={a._id} className="card" style={{ padding: '1rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <p style={{ fontWeight: 600 }}>{a.property?.title || 'Property removed'}</p>
                    {a.property && <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>📍 {a.property.city}</p>}
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      📅 {new Date(a.viewingDate).toLocaleDateString('en-IN')} at {a.viewingTime}
                    </p>
                  </div>
                  <span className={badgeClass(a.status)}>{a.status}</span>
                  {a.status !== 'Cancelled' && (
                    <button className="btn btn-outline btn-sm" onClick={() => handleCancel(a._id)}>Cancel</button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
