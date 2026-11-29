import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import Spinner from '../components/Spinner';
import ErrorMsg from '../components/ErrorMsg';
import PropertyForm from '../components/PropertyForm';

const EditProperty = () => {
  const { id } = useParams<{ id: string }>();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  if (loading) return <div className="container"><Spinner /></div>;
  if (error) return <div className="container page"><ErrorMsg message={error} /></div>;

  return (
    <div className="container page">
      <h1 className="page-title">Edit Property</h1>
      <PropertyForm initial={property!} isEdit />
    </div>
  );
};

export default EditProperty;
