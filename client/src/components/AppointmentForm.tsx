import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ErrorMsg from './ErrorMsg';

interface Props {
  propertyId: string;
  onSuccess: () => void;
}

const AppointmentForm = ({ propertyId, onSuccess }: Props) => {
  const { user } = useAuth();

  const [form, setForm] = useState({
    visitorName: user?.name || '',
    visitorEmail: user?.email || '',
    visitorPhone: user?.phone || '',
    viewingDate: '',
    viewingTime: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const today = new Date().toISOString().split('T')[0];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/appointments', { ...form, propertyId });
      onSuccess();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setError(e?.response?.data?.message || 'Could not book appointment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <ErrorMsg message={error} />}
      <div className="form-group">
        <label>Your Name *</label>
        <input name="visitorName" value={form.visitorName} onChange={handleChange} required placeholder="Full name" />
      </div>
      <div className="form-group">
        <label>Email *</label>
        <input type="email" name="visitorEmail" value={form.visitorEmail} onChange={handleChange} required placeholder="you@example.com" />
      </div>
      <div className="form-group">
        <label>Phone *</label>
        <input type="tel" name="visitorPhone" value={form.visitorPhone} onChange={handleChange} required placeholder="+91 98765 43210" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="form-group">
          <label>Date *</label>
          <input type="date" name="viewingDate" value={form.viewingDate} onChange={handleChange} required min={today} />
        </div>
        <div className="form-group">
          <label>Time *</label>
          <input type="time" name="viewingTime" value={form.viewingTime} onChange={handleChange} required />
        </div>
      </div>
      <div className="form-group">
        <label>Message (optional)</label>
        <textarea name="message" value={form.message} onChange={handleChange} rows={3} maxLength={500} placeholder="Any specific requests…" />
      </div>
      <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
        {loading ? 'Booking…' : 'Book Viewing'}
      </button>
    </form>
  );
};

export default AppointmentForm;
