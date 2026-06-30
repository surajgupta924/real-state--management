import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { propertyApi } from '../../api';
import { showToast } from '../../store/slices/uiSlice';
import { PROPERTY_TYPES } from '../../utils/constants';

const schema = z.object({
  title: z.string().min(5, 'Title required'),
  description: z.string().min(20, 'Description required'),
  propertyType: z.string().min(1, 'Type required'),
  listingType: z.enum(['sale', 'rent']),
  price: z.coerce.number().min(1, 'Price required'),
  bedrooms: z.coerce.number().min(0),
  bathrooms: z.coerce.number().min(0),
  area: z.coerce.number().min(1, 'Area required'),
  furnished: z.string(),
  readyToMove: z.boolean().optional(),
  city: z.string().min(1, 'City required'),
  location: z.string().min(1, 'Location required'),
  state: z.string().optional(),
  amenities: z.string().optional(),
});

const PropertyFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [images, setImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { listingType: 'sale', furnished: 'unfurnished', bedrooms: 0, bathrooms: 0 },
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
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
      formData.append('address', JSON.stringify({ city: data.city, location: data.location, state: data.state || '' }));
      if (data.amenities) {
        formData.append('amenities', JSON.stringify(data.amenities.split(',').map((a) => a.trim()).filter(Boolean)));
      }
      images.forEach((file) => formData.append('images', file));

      if (isEdit) await propertyApi.update(id, formData);
      else await propertyApi.create(formData);

      dispatch(showToast({ message: `Property ${isEdit ? 'updated' : 'created'} successfully`, type: 'success' }));
      navigate('/agent/properties');
    } catch (err) {
      dispatch(showToast({ message: err.response?.data?.message || 'Failed to save property', type: 'error' }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h2 className="text-xl font-bold text-slate-900 mb-6">{isEdit ? 'Edit Property' : 'Add New Property'}</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
          <input {...register('title')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
          {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
          <textarea {...register('description')} rows={4} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
          {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Property Type</label>
            <select {...register('propertyType')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm">
              <option value="">Select type</option>
              {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Listing Type</label>
            <select {...register('listingType')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm">
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Price (₹)</label>
            <input type="number" {...register('price')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Area (sqft)</label>
            <input type="number" {...register('area')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Bedrooms</label>
            <input type="number" {...register('bedrooms')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Bathrooms</label>
            <input type="number" {...register('bathrooms')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Furnished</label>
            <select {...register('furnished')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm">
              <option value="unfurnished">Unfurnished</option>
              <option value="semi-furnished">Semi-Furnished</option>
              <option value="furnished">Furnished</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
            <input {...register('city')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
            <input {...register('location')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Amenities (comma separated)</label>
          <input {...register('amenities')} placeholder="Pool, Gym, Parking" className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register('readyToMove')} className="rounded" />
          Ready to Move
        </label>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Upload Images</label>
          <input type="file" multiple accept="image/*" onChange={(e) => setImages(Array.from(e.target.files))} className="w-full text-sm" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={submitting} className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50">
            {submitting ? 'Saving...' : isEdit ? 'Update Property' : 'Create Property'}
          </button>
          <button type="button" onClick={() => navigate('/agent/properties')} className="rounded-lg border border-slate-200 px-6 py-2.5 text-sm font-medium text-slate-600">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default PropertyFormPage;
