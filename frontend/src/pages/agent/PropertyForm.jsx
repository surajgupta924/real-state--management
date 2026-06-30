import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PROPERTY_TYPES, FURNISHED_OPTIONS, AMENITIES_LIST } from '../../utils/constants';
import api from '../../api/axios';

const schema = z.object({
  title: z.string().min(5),
  description: z.string().min(20),
  propertyType: z.string(),
  listingType: z.string(),
  price: z.coerce.number().positive(),
  bedrooms: z.coerce.number().min(0),
  bathrooms: z.coerce.number().min(0),
  area: z.coerce.number().positive(),
  furnished: z.string(),
  readyToMove: z.boolean().optional(),
  street: z.string(),
  city: z.string(),
  state: z.string().optional(),
  location: z.string().optional(),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
});


export default function PropertyFormPage({ isEdit = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [images, setImages] = useState([]);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    try {
      setError('');
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('propertyType', data.propertyType);
      formData.append('listingType', data.listingType);
      formData.append('price', data.price);
      formData.append('bedrooms', data.bedrooms);
      formData.append('bathrooms', data.bathrooms);
      formData.append('area', data.area);
      formData.append('furnished', data.furnished);
      formData.append('readyToMove', data.readyToMove || false);
      formData.append('address', JSON.stringify({ street: data.street, city: data.city, state: data.state, location: data.location }));
      if (data.lat && data.lng) formData.append('coordinates', JSON.stringify({ lat: data.lat, lng: data.lng }));
      formData.append('amenities', JSON.stringify(selectedAmenities));
      images.forEach((img) => formData.append('images', img));

      if (isEdit && id) {
        await api.put(`/properties/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/properties', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      navigate('/agent/properties');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save property');
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">{isEdit ? 'Edit' : 'Add'} Property</h1>
      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">{error}</div>}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card p-6 space-y-4">
          <h3 className="font-semibold">Basic Information</h3>
          <input {...register('title')} placeholder="Property Title" className="input-field" />
          <textarea {...register('description')} rows={4} placeholder="Description" className="input-field resize-none" />
          <div className="grid grid-cols-2 gap-4">
            <select {...register('propertyType')} className="input-field">
              {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <select {...register('listingType')} className="input-field">
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <input {...register('price')} type="number" placeholder="Price" className="input-field" />
            <input {...register('bedrooms')} type="number" placeholder="Bedrooms" className="input-field" />
            <input {...register('bathrooms')} type="number" placeholder="Bathrooms" className="input-field" />
            <input {...register('area')} type="number" placeholder="Area (sqft)" className="input-field" />
          </div>
          <select {...register('furnished')} className="input-field">
            {FURNISHED_OPTIONS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
          <label className="flex items-center gap-2"><input {...register('readyToMove')} type="checkbox" className="rounded" /> Ready to Move</label>
        </div>

        <div className="card p-6 space-y-4">
          <h3 className="font-semibold">Location</h3>
          <input {...register('street')} placeholder="Street Address" className="input-field" />
          <div className="grid grid-cols-2 gap-4">
            <input {...register('city')} placeholder="City" className="input-field" />
            <input {...register('state')} placeholder="State" className="input-field" />
          </div>
          <input {...register('location')} placeholder="Area/Locality" className="input-field" />
          <div className="grid grid-cols-2 gap-4">
            <input {...register('lat')} type="number" step="any" placeholder="Latitude" className="input-field" />
            <input {...register('lng')} type="number" step="any" placeholder="Longitude" className="input-field" />
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold mb-3">Amenities</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {AMENITIES_LIST.map((a) => (
              <label key={a} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={selectedAmenities.includes(a)} onChange={(e) => {
                  setSelectedAmenities(e.target.checked ? [...selectedAmenities, a] : selectedAmenities.filter((x) => x !== a));
                }} className="rounded" />
                {a}
              </label>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold mb-3">Images</h3>
          <input type="file" multiple accept="image/*" onChange={(e) => setImages(Array.from(e.target.files))} className="input-field" />
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary px-8 py-3">
          {isSubmitting ? 'Saving...' : isEdit ? 'Update Property' : 'Submit Property'}
        </button>
      </form>
    </div>
  );
}
