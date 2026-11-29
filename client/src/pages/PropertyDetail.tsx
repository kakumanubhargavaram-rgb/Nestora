import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import Spinner from '../components/Spinner';
import ErrorMsg from '../components/ErrorMsg';
import AppointmentForm from '../components/AppointmentForm';
import { useAuth } from '../context/AuthContext';

interface Owner {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}

interface Property {
  _id: string;
  title: string;
  description: string;
  listingType: string;
  propertyType: string;
  price: number;
  city: string;
  locality: string;
  state: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  images: string[];
  owner: Owner;
  createdAt: string;
}

const FALLBACK = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800';

const formatPrice = (price: number, listingType: string) => {
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
  return listingType === 'Rent' ? `${formatted}/month` : formatted;
};

const PropertyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentImg, setCurrentImg] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [booked, setBooked] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/properties/${id}`);
        setProperty(data.property);
      } catch {
        setError('Property not found');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Delete this property? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.delete(`/properties/${id}`);
      navigate('/dashboard');
    } catch {
      alert('Could not delete property');
      setDeleting(false);
    }
  };

  if (loading) return <div className="container"><Spinner /></div>;
  if (error || !property) return <div className="container page"><ErrorMsg message={error || 'Property not found'} /></div>;

  const isOwner = user?._id === property.owner._id;
  const images = property.images.length > 0 ? property.images : [FALLBACK];

  return (
    <div className="container page">
      {/* Image gallery */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ position: 'relative', aspectRatio: '16/9', background: '#f1f5f9', borderRadius: 'var(--radius)', overflow: 'hidden', maxHeight: 480 }}>
          <img
            src={images[currentImg]}
            alt={property.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
          />
          <span className={`badge badge-${property.listingType.toLowerCase()}`} style={{ position: 'absolute', top: '1rem', left: '1rem', fontSize: '0.9rem' }}>
            {property.listingType}
          </span>
        </div>
        {images.length > 1 && (
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', overflowX: 'auto' }}>
            {images.map((img, i) => (
              <img
                key={i}
                src={img}
                alt=""
                onClick={() => setCurrentImg(i)}
                style={{ width: 80, height: 60, objectFit: 'cover', borderRadius: 6, cursor: 'pointer', border: i === currentImg ? '2px solid var(--accent)' : '2px solid transparent', flexShrink: 0 }}
                onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
              />
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 340px', gap: '2rem', alignItems: 'start' }}>
        {/* Left column */}
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, flex: 1 }}>{property.title}</h1>
            {isOwner && (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Link to={`/properties/${property._id}/edit`} className="btn btn-outline btn-sm">Edit</Link>
                <button className="btn btn-danger btn-sm" onClick={handleDelete} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete'}</button>
              </div>
            )}
          </div>

          <p style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent)', marginBottom: '0.75rem' }}>
            {formatPrice(property.price, property.listingType)}
          </p>

          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            📍 {property.locality}, {property.city}, {property.state}
          </p>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            <span style={{ background: 'var(--bg-light)', padding: '0.3rem 0.75rem', borderRadius: 20, fontSize: '0.85rem', border: '1px solid var(--border)' }}>{property.propertyType}</span>
            {property.bedrooms != null && <span style={{ background: 'var(--bg-light)', padding: '0.3rem 0.75rem', borderRadius: 20, fontSize: '0.85rem', border: '1px solid var(--border)' }}>🛏 {property.bedrooms} BHK</span>}
            {property.bathrooms != null && <span style={{ background: 'var(--bg-light)', padding: '0.3rem 0.75rem', borderRadius: 20, fontSize: '0.85rem', border: '1px solid var(--border)' }}>🚿 {property.bathrooms} Bath</span>}
            {property.area != null && <span style={{ background: 'var(--bg-light)', padding: '0.3rem 0.75rem', borderRadius: 20, fontSize: '0.85rem', border: '1px solid var(--border)' }}>📐 {property.area.toLocaleString('en-IN')} sq ft</span>}
          </div>

          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.75rem' }}>Description</h2>
          <p style={{ color: 'var(--text)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{property.description}</p>

          <hr style={{ margin: '1.5rem 0', border: 'none', borderTop: '1px solid var(--border)' }} />

          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.75rem' }}>Listed by</h2>
          <p style={{ fontWeight: 600 }}>{property.owner.name}</p>
          {property.owner.email && <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>✉ {property.owner.email}</p>}
          {property.owner.phone && <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>📞 {property.owner.phone}</p>}
        </div>

        {/* Right column – booking */}
        <div>
          <div className="card" style={{ padding: '1.5rem', position: 'sticky', top: '80px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '1rem' }}>Book a Viewing</h3>
            {booked ? (
              <div className="alert alert-success">
                ✅ Appointment booked! We'll be in touch soon.
              </div>
            ) : showForm ? (
              <AppointmentForm propertyId={property._id} onSuccess={() => { setBooked(true); setShowForm(false); }} />
            ) : (
              <>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                  Schedule a free in-person visit for this property.
                </p>
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setShowForm(true)}>
                  Schedule Viewing
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          div[style*="grid-template-columns: minmax(0,1fr) 340px"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default PropertyDetail;
