import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, Star, Building, Home, Briefcase, MapPin } from 'lucide-react';
import { propertyApi } from '../../api';
import PropertyCard from '../../components/property/PropertyCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const categories = [
  { type: 'apartment', label: 'Apartments', icon: Building, count: '500+' },
  { type: 'villa', label: 'Villas', icon: Home, count: '200+' },
  { type: 'office', label: 'Commercial', icon: Briefcase, count: '150+' },
  { type: 'land', label: 'Land', icon: MapPin, count: '100+' },
];

const testimonials = [
  { name: 'Rajesh Kumar', role: 'Home Buyer', text: 'Found my dream home in just 2 weeks. The platform made property search incredibly easy.', rating: 5 },
  { name: 'Priya Sharma', role: 'Investor', text: 'Excellent CRM tools for agents. Lead management and visit scheduling saved us hours.', rating: 5 },
  { name: 'Amit Patel', role: 'First-time Buyer', text: 'The EMI calculator and property comparison features helped me make an informed decision.', rating: 4 },
];

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState({ city: '', propertyType: '' });

  useEffect(() => {
    propertyApi.getFeatured()
      .then(({ data }) => setFeatured(data.data.properties))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const searchUrl = `/properties?${new URLSearchParams(Object.fromEntries(Object.entries(search).filter(([, v]) => v))).toString()}`;

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1600')] bg-cover bg-center opacity-10" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Find Your Perfect Property
            </h1>
            <p className="mt-4 text-lg text-primary-100">
              Discover thousands of properties for sale and rent. Smart search, expert agents, seamless experience.
            </p>
          </div>

          <div className="mt-10 rounded-xl bg-white p-4 shadow-xl sm:p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="City (e.g. Mumbai)"
                value={search.city}
                onChange={(e) => setSearch({ ...search, city: e.target.value })}
                className="rounded-lg border border-slate-200 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              <select
                value={search.propertyType}
                onChange={(e) => setSearch({ ...search, propertyType: e.target.value })}
                className="rounded-lg border border-slate-200 px-4 py-3 text-slate-800 focus:border-primary-500 focus:outline-none"
              >
                <option value="">Property Type</option>
                <option value="apartment">Apartment</option>
                <option value="house">House</option>
                <option value="villa">Villa</option>
                <option value="office">Office</option>
                <option value="land">Land</option>
              </select>
              <Link
                to={searchUrl}
                className="flex items-center justify-center gap-2 rounded-lg bg-primary-600 px-6 py-3 font-semibold text-white hover:bg-primary-700 transition"
              >
                <Search className="h-5 w-5" /> Search Properties
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-slate-900 text-center">Browse by Category</h2>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.map(({ type, label, icon: Icon, count }) => (
              <Link
                key={type}
                to={`/properties?propertyType=${type}`}
                className="group rounded-xl border border-slate-200 p-6 text-center hover:border-primary-300 hover:shadow-md transition"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 group-hover:bg-primary-100 transition">
                  <Icon className="h-7 w-7 text-primary-600" />
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">{label}</h3>
                <p className="mt-1 text-sm text-slate-500">{count} listings</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Featured Properties</h2>
            <Link to="/properties" className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((property) => (
                <PropertyCard key={property._id} property={property} showActions={false} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-slate-900 text-center">What Our Clients Say</h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.name} className="rounded-xl border border-slate-200 p-6">
                <div className="flex gap-1">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="mt-4 text-slate-600 italic">&ldquo;{t.text}&rdquo;</p>
                <div className="mt-4">
                  <p className="font-semibold text-slate-900">{t.name}</p>
                  <p className="text-sm text-slate-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary-600">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white">Ready to Find Your Dream Home?</h2>
          <p className="mt-3 text-primary-100">Join thousands of happy homeowners and investors today.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/properties" className="rounded-lg bg-white px-6 py-3 font-semibold text-primary-600 hover:bg-primary-50 transition">
              Browse Properties
            </Link>
            <Link to="/register" className="rounded-lg border-2 border-white px-6 py-3 font-semibold text-white hover:bg-white/10 transition">
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
