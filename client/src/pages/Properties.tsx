import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import PropertyCard from '../components/PropertyCard';
import PropertyFilters from '../components/PropertyFilters';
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

interface Filters {
  search: string;
  listingType: string;
  propertyType: string;
  minPrice: string;
  maxPrice: string;
  bedrooms: string;
  sort: string;
}

const Properties = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState<Filters>({
    search: searchParams.get('search') || '',
    listingType: searchParams.get('listingType') || '',
    propertyType: searchParams.get('propertyType') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    sort: searchParams.get('sort') || '',
  });

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProperties = useCallback(async (f: Filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (f.search) params.set('search', f.search);
      if (f.listingType) params.set('listingType', f.listingType);
      if (f.propertyType) params.set('propertyType', f.propertyType);
      if (f.minPrice) params.set('minPrice', f.minPrice);
      if (f.maxPrice) params.set('maxPrice', f.maxPrice);
      if (f.bedrooms) params.set('bedrooms', f.bedrooms);
      if (f.sort) params.set('sort', f.sort);
      setSearchParams(params);
      const { data } = await api.get(`/properties?${params.toString()}`);
      setProperties(data.properties);
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [setSearchParams]);

  useEffect(() => {
    fetchProperties(filters);
  }, []); // eslint-disable-line

  const handleFilterChange = (newFilters: Filters) => {
    setFilters(newFilters);
    fetchProperties(newFilters);
  };

  return (
    <div className="container page">
      <h1 className="page-title">Browse Properties</h1>
      <PropertyFilters filters={filters} onChange={handleFilterChange} />

      {loading ? (
        <Spinner />
      ) : properties.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: '3rem' }}>🏘️</p>
          <p style={{ fontSize: '1.1rem', fontWeight: 600, marginTop: '1rem' }}>No properties found</p>
          <p style={{ marginTop: '0.5rem' }}>Try adjusting your filters or search term.</p>
        </div>
      ) : (
        <>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>{properties.length} propert{properties.length === 1 ? 'y' : 'ies'} found</p>
          <div className="property-grid">
            {properties.map(p => <PropertyCard key={p._id} property={p} />)}
          </div>
        </>
      )}
    </div>
  );
};

export default Properties;
