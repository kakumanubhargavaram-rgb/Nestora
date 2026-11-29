import { Link } from 'react-router-dom';

interface Property {
  _id: string;
  title: string;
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
}

interface Props {
  property: Property;
}

const FALLBACK = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600';

const formatPrice = (price: number, listingType: string) => {
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
  return listingType === 'Rent' ? `${formatted}/mo` : formatted;
};

const PropertyCard = ({ property }: Props) => {
  const img = property.images[0] || FALLBACK;

  return (
    <Link to={`/properties/${property._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
      <div className="card" style={{ overflow: 'hidden', transition: 'box-shadow 0.2s' }}
        onMouseEnter={e => (e.currentTarget.style.boxShadow = 'var(--shadow-md)')}
        onMouseLeave={e => (e.currentTarget.style.boxShadow = 'var(--shadow)')}>
        <div style={{ position: 'relative', aspectRatio: '16/10', overflow: 'hidden', background: '#f1f5f9' }}>
          <img
            src={img}
            alt={property.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK; }}
          />
          <span className={`badge badge-${property.listingType.toLowerCase()}`} style={{ position: 'absolute', top: '0.6rem', left: '0.6rem' }}>
            {property.listingType}
          </span>
        </div>
        <div style={{ padding: '1rem' }}>
          <p style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent)' }}>
            {formatPrice(property.price, property.listingType)}
          </p>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: '0.25rem 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {property.title}
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.6rem' }}>
            📍 {property.locality}, {property.city}
          </p>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
            <span style={{ background: 'var(--bg-light)', padding: '0.2rem 0.5rem', borderRadius: 4 }}>{property.propertyType}</span>
            {property.bedrooms != null && <span>🛏 {property.bedrooms} BHK</span>}
            {property.area != null && <span>📐 {property.area.toLocaleString('en-IN')} sq ft</span>}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;
