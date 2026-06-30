import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import api from '../../api/axios';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(10, 'Valid phone required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export default function InquiryForm({ propertyId }) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    try {
      setError('');
      await api.post('/leads', { ...data, propertyId });
      setSubmitted(true);
      reset();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit inquiry');
    }
  };

  if (submitted) {
    return (
      <div className="card p-6 text-center">
        <div className="text-green-600 text-4xl mb-2">✓</div>
        <h3 className="font-semibold text-lg">Inquiry Submitted!</h3>
        <p className="text-gray-600 mt-1">Our agent will contact you shortly.</p>
        <button onClick={() => setSubmitted(false)} className="btn-primary mt-4">Send Another</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
      <h3 className="font-semibold text-lg">Send Inquiry</h3>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div>
        <input {...register('name')} placeholder="Your Name" className="input-field" />
        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
      </div>
      <div>
        <input {...register('email')} type="email" placeholder="Email Address" className="input-field" />
        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
      </div>
      <div>
        <input {...register('phone')} placeholder="Phone Number" className="input-field" />
        {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
      </div>
      <div>
        <textarea {...register('message')} rows={4} placeholder="Your message..." className="input-field resize-none" />
        {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message.message}</p>}
      </div>
      <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
        {isSubmitting ? 'Sending...' : 'Send Inquiry'}
      </button>
    </form>
  );
}
