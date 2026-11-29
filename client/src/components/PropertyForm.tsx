import { useState, useRef } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import ErrorMsg from './ErrorMsg';

interface PropertyData {
  _id?: string;
  title?: string;
  description?: string;
  listingType?: string;
  propertyType?: string;
  price?: number;
  city?: string;
  locality?: string;
  state?: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  images?: string[];
}

interface Props {
  initial?: PropertyData;
  isEdit?: boolean;
}

const PropertyForm = ({ initial, isEdit }: Props) => {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    listingType: initial?.listingType || 'Buy',
    propertyType: initial?.propertyType || 'Apartment',
    price: initial?.price?.toString() || '',
    city: initial?.city || '',
    locality: initial?.locality || '',
    state: initial?.state || '',
    bedrooms: initial?.bedrooms?.toString() || '',
    bathrooms: initial?.bathrooms?.toString() || '',
    area: initial?.area?.toString() || '',
  });

  const [existingImages, setExistingImages] = useState<string[]>(initial?.images || []);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files);
    const total = existingImages.length + newFiles.length + selected.length;
    if (total > 4) {
      setError('You can upload a maximum of 4 images');
      return;
    }
    setNewFiles(prev => [...prev, ...selected]);
  };

  const removeExisting = (url: string) => {
    setExistingImages(prev => prev.filter(u => u !== url));
  };

  const removeNew = (idx: number) => {
    setNewFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      existingImages.forEach(url => formData.append('existingImages', url));
      newFiles.forEach(f => formData.append('images', f));

      if (isEdit && initial?._id) {
        await api.put(`/properties/${initial._id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        navigate(`/properties/${initial._id}`);
      } else {
        const { data } = await api.post('/properties', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        navigate(`/properties/${data.property._id}`);
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setError(e?.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const totalImages = existingImages.length + newFiles.length;

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 700 }}>
      {error && <ErrorMsg message={error} />}

      <div className="form-group">
        <label>Title *</label>
        <input name="title" value={form.title} onChange={handleChange} required maxLength={200} placeholder="e.g. 3 BHK Apartment in Bandra West" />
      </div>

      <div className="form-group">
        <label>Description *</label>
        <textarea name="description" value={form.description} onChange={handleChange} required rows={4} maxLength={2000} placeholder="Describe the property…" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="form-group">
          <label>Listing Type *</label>
          <select name="listingType" value={form.listingType} onChange={handleChange} required>
            <option value="Buy">Buy</option>
            <option value="Rent">Rent</option>
          </select>
        </div>
        <div className="form-group">
          <label>Property Type *</label>
          <select name="propertyType" value={form.propertyType} onChange={handleChange} required>
            <option>Apartment</option>
            <option>House</option>
            <option>Villa</option>
            <option>Plot</option>
            <option>Commercial</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Price in ₹ *</label>
        <input type="number" name="price" value={form.price} onChange={handleChange} required min={1} placeholder="e.g. 7500000" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
        <div className="form-group">
          <label>City *</label>
          <input name="city" value={form.city} onChange={handleChange} required placeholder="Mumbai" />
        </div>
        <div className="form-group">
          <label>Locality *</label>
          <input name="locality" value={form.locality} onChange={handleChange} required placeholder="Bandra West" />
        </div>
        <div className="form-group">
          <label>State *</label>
          <input name="state" value={form.state} onChange={handleChange} required placeholder="Maharashtra" />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
        <div className="form-group">
          <label>Bedrooms</label>
          <input type="number" name="bedrooms" value={form.bedrooms} onChange={handleChange} min={0} placeholder="3" />
        </div>
        <div className="form-group">
          <label>Bathrooms</label>
          <input type="number" name="bathrooms" value={form.bathrooms} onChange={handleChange} min={0} placeholder="2" />
        </div>
        <div className="form-group">
          <label>Area (sq ft)</label>
          <input type="number" name="area" value={form.area} onChange={handleChange} min={0} placeholder="1200" />
        </div>
      </div>

      {/* Images */}
      <div className="form-group">
        <label>Images (up to 4)</label>
        {existingImages.length > 0 && (
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
            {existingImages.map(url => (
              <div key={url} style={{ position: 'relative', width: 80, height: 80 }}>
                <img src={url} alt="" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 6 }} />
                <button type="button" onClick={() => removeExisting(url)}
                  style={{ position: 'absolute', top: -6, right: -6, background: '#ef4444', color: '#fff', border: 'none', borderRadius: '50%', width: 20, height: 20, fontSize: 12, cursor: 'pointer' }}>
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
        {newFiles.map((f, i) => (
          <div key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--bg-light)', borderRadius: 4, padding: '0.2rem 0.5rem', marginRight: '0.5rem', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
            {f.name}
            <button type="button" onClick={() => removeNew(i)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>✕</button>
          </div>
        ))}
        {totalImages < 4 && (
          <>
            <input type="file" ref={fileRef} onChange={handleFileChange} accept="image/*" multiple style={{ display: 'none' }} />
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()}>
              + Add image
            </button>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginLeft: '0.5rem' }}>{totalImages}/4 selected</span>
          </>
        )}
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving…' : isEdit ? 'Update Property' : 'List Property'}
        </button>
        <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Cancel</button>
      </div>
    </form>
  );
};

export default PropertyForm;
