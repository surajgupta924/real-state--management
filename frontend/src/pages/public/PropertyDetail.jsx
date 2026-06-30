import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Bed, Bath, Maximize, MapPin, Calendar, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchPropertyById, clearCurrent } from '../../store/slices/propertySlice';
import PropertyCard from '../../components/common/PropertyCard';
import InquiryForm from '../../components/forms/InquiryForm';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatPrice, formatDate } from '../../utils/constants';
import api from '../../api/axios';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { current: property, similar, loading } = useSelector((s) => s.property);
  const { user, isAuthenticated } = useSelector((s) => s.auth);
  const [imageIndex, setImageIndex] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [visitForm, setVisitForm] = useState({ scheduledDate: '', scheduledTime: '', message: '' });

  useEffect(() => {
    dispatch(fetchPropertyById(id));
    api.get(`/reviews/property/${id}`).then((res) => setReviews(res.data.data.reviews)).catch(() => {});
    return () => dispatch(clearCurrent());
  }, [dispatch, id]);

  const handleScheduleVisit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/visits', { propertyId: id, ...visitForm });
      setShowVisitModal(false);
      alert('Visit request submitted successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to schedule visit');
    }
  };

  if (loading || !property) return <LoadingSpinner size="lg" />;

  const images = property.images?.length ? property.images : [{ url: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800' }];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Image Gallery */}
      <div className="relative aspect-[16/9] md:aspect-[21/9] rounded-xl overflow-hidden mb-6">
        <img src={images[imageIndex]?.url} alt={property.title} className="w-full h-full object-cover" />
        {images.length > 1 && (
          <>
            <button onClick={() => setImageIndex((i) => (i - 1 + images.length) % images.length)} className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full" aria-label="Previous image">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button onClick={() => setImageIndex((i) => (i + 1) % images.length)} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full" aria-label="Next image">
              <ChevronRight className="w-6 h-6" />
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {images.map((_, i) => (
                <button key={i} onClick={() => setImageIndex(i)} className={`w-2 h-2 rounded-full ${i === imageIndex ? 'bg-white' : 'bg-white/50'}`} aria-label={`Image ${i + 1}`} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex flex-wrap gap-2 mb-2">
              <span className="bg-primary-100 text-primary-700 text-xs font-semibold px-2 py-1 rounded capitalize">{property.propertyType}</span>
              <span className="bg-green-100 text-green-700 text-xs font-semibold px-2 py-1 rounded capitalize">{property.listingType}</span>
              {property.readyToMove && <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-1 rounded">Ready to Move</span>}
            </div>
            <h1 className="text-3xl font-bold">{property.title}</h1>
            <p className="text-gray-500 flex items-center gap-1 mt-2"><MapPin className="w-4 h-4" /> {property.address?.street}, {property.address?.city}</p>
            <p className="text-3xl font-bold text-primary-600 mt-4">{formatPrice(property.price)}</p>
          </div>

          <div className="flex flex-wrap gap-6 card p-4">
            {property.bedrooms > 0 && <div className="flex items-center gap-2"><Bed className="w-5 h-5 text-primary-600" /><span>{property.bedrooms} Bedrooms</span></div>}
            {property.bathrooms > 0 && <div className="flex items-center gap-2"><Bath className="w-5 h-5 text-primary-600" /><span>{property.bathrooms} Bathrooms</span></div>}
            <div className="flex items-center gap-2"><Maximize className="w-5 h-5 text-primary-600" /><span>{property.area} {property.areaUnit}</span></div>
            <div className="capitalize">{property.furnished?.replace('-', ' ')}</div>
          </div>

          <div className="card p-6">
            <h2 className="font-semibold text-lg mb-3">Description</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line">{property.description}</p>
          </div>

          {property.amenities?.length > 0 && (
            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-3">Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {property.amenities.map((a) => (
                  <div key={a} className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="w-2 h-2 bg-primary-500 rounded-full" /> {a}
                  </div>
                ))}
              </div>
            </div>
          )}

          {property.coordinates?.lat && (
            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-3">Location</h2>
              <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center">
                <iframe
                  title="Property Location"
                  width="100%"
                  height="100%"
                  style={{ border: 0, borderRadius: '0.5rem', minHeight: 300 }}
                  loading="lazy"
                  src={`https://maps.google.com/maps?q=${property.coordinates.lat},${property.coordinates.lng}&z=15&output=embed`}
                />
              </div>
            </div>
          )}

          {reviews.length > 0 && (
            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4">Reviews ({reviews.length})</h2>
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r._id} className="border-b pb-4 last:border-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{r.buyer?.name}</span>
                      <div className="flex">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="w-3 h-3 fill-accent-500 text-accent-500" />)}</div>
                      <span className="text-xs text-gray-400">{formatDate(r.createdAt)}</span>
                    </div>
                    <p className="text-gray-600 mt-1 text-sm">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {property.agent && (
            <div className="card p-6">
              <h3 className="font-semibold mb-4">Listed By</h3>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-xl">
                  {property.agent.name?.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold">{property.agent.name}</p>
                  {property.agent.agency && <p className="text-sm text-gray-500">{property.agent.agency}</p>}
                  {property.agent.rating > 0 && (
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="w-4 h-4 fill-accent-500 text-accent-500" />
                      {property.agent.rating} ({property.agent.reviewCount} reviews)
                    </div>
                  )}
                </div>
              </div>
              {property.agent.phone && <p className="text-sm text-gray-600 mt-3">{property.agent.phone}</p>}
              {property.agent.email && <p className="text-sm text-gray-600">{property.agent.email}</p>}
            </div>
          )}

          <InquiryForm propertyId={id} />

          {isAuthenticated && user?.role === 'buyer' && (
            <button onClick={() => setShowVisitModal(true)} className="btn-primary w-full flex items-center justify-center gap-2">
              <Calendar className="w-5 h-5" /> Schedule Visit
            </button>
          )}
        </div>
      </div>

      {similar?.length > 0 && (
        <section className="mt-12">
          <h2 className="section-title mb-6">Similar Properties</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similar.map((p) => <PropertyCard key={p._id} property={p} />)}
          </div>
        </section>
      )}

      {showVisitModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleScheduleVisit} className="card p-6 w-full max-w-md space-y-4">
            <h3 className="font-semibold text-lg">Schedule a Visit</h3>
            <input type="date" required value={visitForm.scheduledDate} onChange={(e) => setVisitForm({ ...visitForm, scheduledDate: e.target.value })} className="input-field" min={new Date().toISOString().split('T')[0]} />
            <input type="time" required value={visitForm.scheduledTime} onChange={(e) => setVisitForm({ ...visitForm, scheduledTime: e.target.value })} className="input-field" />
            <textarea value={visitForm.message} onChange={(e) => setVisitForm({ ...visitForm, message: e.target.value })} placeholder="Additional message..." className="input-field resize-none" rows={3} />
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowVisitModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" className="btn-primary flex-1">Submit Request</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
