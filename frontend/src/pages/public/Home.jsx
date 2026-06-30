import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, Star, Building, Home, Store, MapPin } from 'lucide-react';
import { fetchFeatured } from '../../store/slices/propertySlice';
import PropertyCard from '../../components/common/PropertyCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const categories = [
  { type: 'apartment', label: 'Apartments', icon: Building, count: '500+' },
  { type: 'house', label: 'Houses', icon: Home, count: '300+' },
  { type: 'villa', label: 'Villas', icon: Home, count: '150+' },
  { type: 'commercial', label: 'Commercial', icon: Store, count: '200+' },
];

const testimonials = [
  { name: 'Priya Sharma', role: 'Home Buyer', text: 'Found our dream home in just 2 weeks! The platform made everything seamless.', rating: 5 },
  { name: 'Rajesh Kumar', role: 'Investor', text: 'Excellent property listings with verified agents. Highly recommended for serious buyers.', rating: 5 },
  { name: 'Anita Desai', role: 'First-time Buyer', text: 'The EMI calculator and comparison tools helped me make an informed decision.', rating: 4 },
];

export default function HomePage() {
  const dispatch = useDispatch();
  const { featured, loading } = useSelector((s) => s.property);

  useEffect(() => { dispatch(fetchFeatured()); }, [dispatch]);

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-800 via-primary-700 to-primary-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Find Your Perfect <span className="text-accent-500">Dream Property</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-100 mt-6">
              Discover premium properties with verified agents. Buy, rent, or invest with confidence.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link to="/properties" className="btn-primary bg-white text-primary-700 hover:bg-gray-100 flex items-center justify-center gap-2 px-8 py-3 text-lg">
                Browse Properties <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/register" className="btn-outline border-white text-white hover:bg-white hover:text-primary-700 px-8 py-3 text-lg text-center">
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="max-w-5xl mx-auto px-4 -mt-10 relative z-10">
        <div className="card p-6 shadow-lg">
          <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.target); window.location.href = `/properties?search=${fd.get('search')}&city=${fd.get('city')}`; }} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input name="search" placeholder="Search properties..." className="input-field md:col-span-2" />
            <input name="city" placeholder="City" className="input-field" />
            <button type="submit" className="btn-primary flex items-center justify-center gap-2">
              <Search className="w-5 h-5" /> Search
            </button>
          </form>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="section-title">Property Categories</h2>
          <p className="section-subtitle">Explore properties by type</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map(({ type, label, icon: Icon, count }) => (
            <Link key={type} to={`/properties?propertyType=${type}`} className="card p-6 text-center hover:shadow-md transition-shadow group">
              <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center mx-auto group-hover:bg-primary-100 transition-colors">
                <Icon className="w-7 h-7 text-primary-600" />
              </div>
              <h3 className="font-semibold mt-4">{label}</h3>
              <p className="text-sm text-gray-500">{count} listings</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Properties */}
      <section className="bg-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="section-title">Featured Properties</h2>
              <p className="section-subtitle">Handpicked premium listings</p>
            </div>
            <Link to="/properties" className="text-primary-600 font-medium flex items-center gap-1 hover:gap-2 transition-all">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {loading ? <LoadingSpinner /> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.length > 0 ? featured.map((p) => <PropertyCard key={p._id} property={p} />) : (
                <p className="col-span-full text-center text-gray-500 py-8">No featured properties yet. Check back soon!</p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="section-title">What Our Clients Say</h2>
          <p className="section-subtitle">Trusted by thousands of happy customers</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <div key={i} className="card p-6">
              <div className="flex gap-1 mb-3">
                {Array.from({ length: t.rating }).map((_, j) => <Star key={j} className="w-4 h-4 fill-accent-500 text-accent-500" />)}
              </div>
              <p className="text-gray-600 italic">&ldquo;{t.text}&rdquo;</p>
              <div className="mt-4 pt-4 border-t">
                <p className="font-semibold">{t.name}</p>
                <p className="text-sm text-gray-500">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <MapPin className="w-12 h-12 mx-auto mb-4 text-accent-500" />
          <h2 className="text-3xl md:text-4xl font-bold">Ready to Find Your Dream Home?</h2>
          <p className="text-primary-100 mt-4 text-lg">Join thousands of buyers who found their perfect property with us.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link to="/properties" className="btn-primary bg-white text-primary-700 hover:bg-gray-100 px-8 py-3">Browse Properties</Link>
            <Link to="/register" className="btn-outline border-white text-white hover:bg-white hover:text-primary-700 px-8 py-3">Create Account</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
