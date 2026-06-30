import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Bed, Bath, Maximize, MapPin, Star, Phone, Mail, Calendar,
  CheckCircle, Heart, GitCompare, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { propertyApi, leadApi, reviewApi, visitApi, wishlistApi } from '../../api';
import PropertyCard from '../../components/property/PropertyCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatPrice, getPrimaryImage } from '../../utils/constants';
import { addToCompare } from '../../store/slices/compareSlice';
import { showToast } from '../../store/slices/uiSlice';

const inquirySchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(10, 'Valid phone required'),
  message: z.string().optional(),
});

const visitSchema = z.object({
  scheduledDate: z.string().min(1, 'Date is required'),
  scheduledTime: z.string().min(1, 'Time is required'),
  message: z.string().optional(),
});

const PropertyDetailsPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [property, setProperty] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const inquiryForm = useForm({ resolver: zodResolver(inquirySchema), defaultValues: { name: user?.name || '', email: user?.email || '', phone: user?.phone || '' } });
  const visitForm = useForm({ resolver: zodResolver(visitSchema) });
  const reviewForm = useForm({ defaultValues: { rating: 5, comment: '' } });

  useEffect(() => {
    setLoading(true);
    propertyApi.getById(id)
      .then(({ data }) => {
        setProperty(data.data.property);
        setSimilar(data.data.similar || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));

    reviewApi.getByProperty(id).then(({ data }) => setReviews(data.data.reviews)).catch(() => {});
  }, [id]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'buyer') {
      wishlistApi.get().then(({ data }) => {
        const ids = data.data.wishlist?.properties?.map((p) => p._id || p) || [];
        setIsWishlisted(ids.includes(id));
      }).catch(() => {});
    }
  }, [isAuthenticated, user, id]);

  const handleInquiry = async (data) => {
    try {
      await leadApi.create({ ...data, propertyId: id });
      dispatch(showToast({ message: 'Inquiry submitted successfully!', type: 'success' }));
      inquiryForm.reset();
    } catch (err) {
      dispatch(showToast({ message: err.response?.data?.message || 'Failed to submit inquiry', type: 'error' }));
    }
  };

  const handleVisit = async (data) => {
    if (!isAuthenticated) {
      dispatch(showToast({ message: 'Please login to schedule a visit', type: 'error' }));
      return;
    }
    try {
      await visitApi.create({ ...data, propertyId: id });
      dispatch(showToast({ message: 'Visit request submitted!', type: 'success' }));
      setShowVisitModal(false);
      visitForm.reset();
    } catch (err) {
      dispatch(showToast({ message: err.response?.data?.message || 'Failed to schedule visit', type: 'error' }));
    }
  };

  const handleReview = async (data) => {
    if (!isAuthenticated) return;
    try {
      await reviewApi.create({ ...data, propertyId: id, agentId: property.agent._id });
      dispatch(showToast({ message: 'Review submitted!', type: 'success' }));
      const { data: reviewData } = await reviewApi.getByProperty(id);
      setReviews(reviewData.data.reviews);
      reviewForm.reset();
    } catch (err) {
      dispatch(showToast({ message: err.response?.data?.message || 'Failed to submit review', type: 'error' }));
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!property) return <div className="text-center py-16">Property not found</div>;

  const images = property.images?.length ? property.images : [{ url: getPrimaryImage(property) }];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Gallery */}
          <div className="rounded-xl overflow-hidden">
            <div className="relative aspect-[16/10]">
              <img src={images[activeImage]?.url} alt={property.title} className="h-full w-full object-cover" />
              {images.length > 1 && (
                <>
                  <button onClick={() => setActiveImage((p) => (p > 0 ? p - 1 : images.length - 1))} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 hover:bg-white">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button onClick={() => setActiveImage((p) => (p < images.length - 1 ? p + 1 : 0))} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 hover:bg-white">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 p-3 bg-white border border-t-0 border-slate-200 overflow-x-auto">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImage(i)} className={`shrink-0 h-16 w-24 rounded-lg overflow-hidden border-2 ${activeImage === i ? 'border-primary-600' : 'border-transparent'}`}>
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{property.title}</h1>
                <p className="mt-1 flex items-center gap-1 text-slate-500">
                  <MapPin className="h-4 w-4" /> {property.address?.location}, {property.address?.city}
                </p>
              </div>
              <p className="text-2xl font-bold text-primary-600">{formatPrice(property.price, property.listingType)}</p>
            </div>

            <div className="mt-6 flex flex-wrap gap-6 text-slate-600">
              {property.bedrooms > 0 && <span className="flex items-center gap-2"><Bed className="h-5 w-5" /> {property.bedrooms} Bedrooms</span>}
              {property.bathrooms > 0 && <span className="flex items-center gap-2"><Bath className="h-5 w-5" /> {property.bathrooms} Bathrooms</span>}
              <span className="flex items-center gap-2"><Maximize className="h-5 w-5" /> {property.area} sqft</span>
              <span className="capitalize">{property.furnished?.replace('-', ' ')}</span>
              {property.readyToMove && <span className="flex items-center gap-1 text-green-600"><CheckCircle className="h-4 w-4" /> Ready to Move</span>}
            </div>

            <div className="mt-6 border-t border-slate-200 pt-6">
              <h3 className="font-semibold text-slate-900">Description</h3>
              <p className="mt-2 text-slate-600 leading-relaxed">{property.description}</p>
            </div>

            {property.amenities?.length > 0 && (
              <div className="mt-6 border-t border-slate-200 pt-6">
                <h3 className="font-semibold text-slate-900">Amenities</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {property.amenities.map((a) => (
                    <span key={a} className="rounded-full bg-primary-50 px-3 py-1 text-sm text-primary-700">{a}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Map */}
            {property.coordinates?.lat && (
              <div className="mt-6 border-t border-slate-200 pt-6">
                <h3 className="font-semibold text-slate-900 mb-3">Location</h3>
                <div className="rounded-lg overflow-hidden h-64 bg-slate-100">
                  <iframe
                    title="Property Location"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    src={`https://maps.google.com/maps?q=${property.coordinates.lat},${property.coordinates.lng}&z=15&output=embed`}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Reviews */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="font-semibold text-slate-900">Reviews ({reviews.length})</h3>
            {isAuthenticated && user?.role === 'buyer' && (
              <form onSubmit={reviewForm.handleSubmit(handleReview)} className="mt-4 space-y-3 border-b border-slate-200 pb-4">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => reviewForm.setValue('rating', n)}>
                      <Star className={`h-5 w-5 ${n <= reviewForm.watch('rating') ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`} />
                    </button>
                  ))}
                </div>
                <textarea {...reviewForm.register('comment')} placeholder="Write a review..." className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" rows={3} />
                <button type="submit" className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">Submit Review</button>
              </form>
            )}
            <div className="mt-4 space-y-4">
              {reviews.map((r) => (
                <div key={r._id} className="border-b border-slate-100 pb-4 last:border-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-slate-900">{r.buyer?.name}</p>
                    <div className="flex">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />)}</div>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Agent */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="font-semibold text-slate-900">Listed By</h3>
            <div className="mt-4 flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
                {property.agent?.name?.charAt(0)}
              </div>
              <div>
                <p className="font-medium text-slate-900">{property.agent?.name}</p>
                <p className="text-sm text-slate-500">{property.agent?.agency}</p>
                {property.agent?.rating > 0 && (
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm">{property.agent.rating} ({property.agent.reviewCount} reviews)</span>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              {property.agent?.phone && <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> {property.agent.phone}</p>}
              {property.agent?.email && <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> {property.agent.email}</p>}
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => setShowVisitModal(true)} className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-primary-600 py-2.5 text-sm font-medium text-white hover:bg-primary-700">
                <Calendar className="h-4 w-4" /> Schedule Visit
              </button>
              <button
                onClick={() => {
                  if (isAuthenticated) {
                    wishlistApi.toggle(id).then(({ data }) => {
                      setIsWishlisted(data.data.added);
                      dispatch(showToast({ message: data.message, type: 'success' }));
                    });
                  } else dispatch(showToast({ message: 'Please login first', type: 'error' }));
                }}
                className="rounded-lg border border-slate-200 p-2.5 hover:border-red-200 hover:text-red-600"
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
              <button
                onClick={() => { dispatch(addToCompare(property)); dispatch(showToast({ message: 'Added to compare', type: 'success' })); }}
                className="rounded-lg border border-slate-200 p-2.5 hover:border-primary-200 hover:text-primary-600"
              >
                <GitCompare className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="font-semibold text-slate-900">Send Inquiry</h3>
            <form onSubmit={inquiryForm.handleSubmit(handleInquiry)} className="mt-4 space-y-3">
              <input {...inquiryForm.register('name')} placeholder="Your Name" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              {inquiryForm.formState.errors.name && <p className="text-xs text-red-500">{inquiryForm.formState.errors.name.message}</p>}
              <input {...inquiryForm.register('email')} placeholder="Email" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              <input {...inquiryForm.register('phone')} placeholder="Phone" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              <textarea {...inquiryForm.register('message')} placeholder="Message (optional)" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" rows={3} />
              <button type="submit" className="w-full rounded-lg bg-primary-600 py-2.5 text-sm font-medium text-white hover:bg-primary-700">Send Inquiry</button>
            </form>
          </div>
        </div>
      </div>

      {/* Similar Properties */}
      {similar.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Similar Properties</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((p) => <PropertyCard key={p._id} property={p} showActions={false} />)}
          </div>
        </div>
      )}

      {/* Visit Modal */}
      {showVisitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6">
            <h3 className="text-lg font-semibold text-slate-900">Schedule a Visit</h3>
            <form onSubmit={visitForm.handleSubmit(handleVisit)} className="mt-4 space-y-3">
              <input type="date" {...visitForm.register('scheduledDate')} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              <input type="time" {...visitForm.register('scheduledTime')} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              <textarea {...visitForm.register('message')} placeholder="Additional notes" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" rows={2} />
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowVisitModal(false)} className="flex-1 rounded-lg border border-slate-200 py-2 text-sm font-medium">Cancel</button>
                <button type="submit" className="flex-1 rounded-lg bg-primary-600 py-2 text-sm font-medium text-white">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyDetailsPage;
