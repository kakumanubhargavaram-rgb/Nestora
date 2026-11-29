import { useState } from 'react';

interface Filters {
  search: string;
  listingType: string;
  propertyType: string;
  minPrice: string;
  maxPrice: string;
  bedrooms: string;
  sort: string;
}

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const PropertyFilters = ({ filters, onChange }: Props) => {
  const [local, setLocal] = useState(filters);

  const update = (field: keyof Filters, value: string) => {
    const updated = { ...local, [field]: value };
    setLocal(updated);
    onChange(updated);
  };

  const reset = () => {
    const empty: Filters = { search: '', listingType: '', propertyType: '', minPrice: '', maxPrice: '', bedrooms: '', sort: '' };
    setLocal(empty);
    onChange(empty);
  };

  return (
    <div style={{ background: 'var(--bg-light)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '1.25rem', marginBottom: '1.5rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <input
            type="text"
            placeholder="Search city or locality…"
            value={local.search}
            onChange={e => update('search', e.target.value)}
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <select value={local.listingType} onChange={e => update('listingType', e.target.value)}>
            <option value="">Buy or Rent</option>
            <option value="Buy">Buy</option>
            <option value="Rent">Rent</option>
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <select value={local.propertyType} onChange={e => update('propertyType', e.target.value)}>
            <option value="">Property type</option>
            <option>Apartment</option>
            <option>House</option>
            <option>Villa</option>
            <option>Plot</option>
            <option>Commercial</option>
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <input type="number" placeholder="Min price (₹)" value={local.minPrice} onChange={e => update('minPrice', e.target.value)} />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <input type="number" placeholder="Max price (₹)" value={local.maxPrice} onChange={e => update('maxPrice', e.target.value)} />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <select value={local.bedrooms} onChange={e => update('bedrooms', e.target.value)}>
            <option value="">Bedrooms</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4 BHK</option>
            <option value="5">5+ BHK</option>
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <select value={local.sort} onChange={e => update('sort', e.target.value)}>
            <option value="">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <button className="btn btn-outline btn-sm" onClick={reset} type="button">Clear filters</button>
        </div>
      </div>
    </div>
  );
};

export default PropertyFilters;
