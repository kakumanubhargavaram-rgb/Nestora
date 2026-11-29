import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import PropertyCard from '../components/PropertyCard';
import Spinner from '../components/Spinner';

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

const Home = () => {
  const [search, setSearch] = useState('');
  const [listingType, setListingType] = useState('Buy');
  const [featured, setFeatured] = useState<Property[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await api.get('/properties?sort=newest');
        setFeatured(data.properties.slice(0, 6));
      } catch {
        // silent
      } finally {
        setLoadingFeatured(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (listingType) params.set('listingType', listingType);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero */}
      <section style={{ background: 'var(--bg-light)', borderBottom: '1px solid var(--border)', padding: '4rem 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 'clamp(1.8rem, 5vw, 2.8rem)', fontWeight: 800, marginBottom: '1rem' }}>
            Find Your Perfect Home in India
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '2rem', maxWidth: 500, margin: '0 auto 2rem' }}>
            Browse thousands of properties across top Indian cities — buy or rent with ease.
          </p>
          <form onSubmit={handleSearch} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center', maxWidth: 650, margin: '0 auto' }}>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by city or locality…"
              style={{ flex: 1, minWidth: 220, padding: '0.7rem 1rem', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '1rem', fontFamily: 'inherit' }}
            />
            <select
              value={listingType}
              onChange={e => setListingType(e.target.value)}
              style={{ padding: '0.7rem 1rem', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '1rem', fontFamily: 'inherit', background: '#fff', color: 'var(--text)' }}
            >
              <option value="Buy">Buy</option>
              <option value="Rent">Rent</option>
            </select>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.7rem 1.5rem' }}>
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Recently listed */}
      <section className="container page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Recently Added Properties</h2>
          <a href="/properties" className="btn btn-outline btn-sm">Browse all →</a>
        </div>
        {loadingFeatured ? (
          <Spinner />
        ) : featured.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No properties yet. Be the first to list one!</p>
        ) : (
          <div className="property-grid">
            {featured.map(p => <PropertyCard key={p._id} property={p} />)}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
