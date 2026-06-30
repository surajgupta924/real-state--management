import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { fetchProperties } from '../../store/slices/propertySlice';
import PropertyCard from '../../components/common/PropertyCard';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { PROPERTY_TYPES, FURNISHED_OPTIONS } from '../../utils/constants';

export default function PropertiesPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { properties, pagination, loading } = useSelector((s) => s.property);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    city: searchParams.get('city') || '',
    propertyType: searchParams.get('propertyType') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    bathrooms: searchParams.get('bathrooms') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minArea: searchParams.get('minArea') || '',
    maxArea: searchParams.get('maxArea') || '',
    furnished: searchParams.get('furnished') || '',
    readyToMove: searchParams.get('readyToMove') || '',
    listingType: searchParams.get('listingType') || '',
    sort: searchParams.get('sort') || '-createdAt',
  });

  const page = Number(searchParams.get('page')) || 1;

  useEffect(() => {
    const params = { ...filters, page, limit: 12 };
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);
    dispatch(fetchProperties(params));
  }, [dispatch, page, filters]);

  const applyFilters = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newFilters = {};
    fd.forEach((v, k) => { if (v) newFilters[k] = v; });
    setFilters(newFilters);
    setSearchParams({ ...newFilters, page: '1' });
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({});
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="section-title">Properties</h1>
          <p className="section-subtitle">{pagination.total || 0} properties found</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <select
            value={filters.sort}
            onChange={(e) => { setFilters({ ...filters, sort: e.target.value }); setSearchParams({ ...filters, sort: e.target.value, page: '1' }); }}
            className="input-field w-auto"
          >
            <option value="-createdAt">Newest First</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="-views">Most Viewed</option>
          </select>
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        <aside className={`${showFilters ? 'fixed inset-0 z-50 bg-black/30 md:static md:bg-transparent md:w-72 shrink-0' : 'hidden md:block md:w-72 shrink-0'}`}>
          <form onSubmit={applyFilters} className={`card p-6 space-y-4 ${showFilters ? 'absolute right-0 top-0 bottom-0 w-80 overflow-y-auto md:static md:w-full' : ''}`}>
            <div className="flex justify-between items-center md:hidden">
              <h3 className="font-semibold">Filters</h3>
              <button type="button" onClick={() => setShowFilters(false)}><X className="w-5 h-5" /></button>
            </div>
            <input name="search" defaultValue={filters.search} placeholder="Search..." className="input-field" />
            <input name="city" defaultValue={filters.city} placeholder="City" className="input-field" />
            <input name="location" defaultValue={filters.location} placeholder="Location/Area" className="input-field" />
            <select name="propertyType" defaultValue={filters.propertyType} className="input-field">
              <option value="">All Types</option>
              {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <select name="listingType" defaultValue={filters.listingType} className="input-field">
              <option value="">Sale & Rent</option>
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input name="bedrooms" type="number" defaultValue={filters.bedrooms} placeholder="Min Beds" className="input-field" />
              <input name="bathrooms" type="number" defaultValue={filters.bathrooms} placeholder="Min Baths" className="input-field" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input name="minPrice" type="number" defaultValue={filters.minPrice} placeholder="Min Price" className="input-field" />
              <input name="maxPrice" type="number" defaultValue={filters.maxPrice} placeholder="Max Price" className="input-field" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input name="minArea" type="number" defaultValue={filters.minArea} placeholder="Min Area" className="input-field" />
              <input name="maxArea" type="number" defaultValue={filters.maxArea} placeholder="Max Area" className="input-field" />
            </div>
            <select name="furnished" defaultValue={filters.furnished} className="input-field">
              <option value="">Furnished Status</option>
              {FURNISHED_OPTIONS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm">
              <input name="readyToMove" type="checkbox" value="true" defaultChecked={filters.readyToMove === 'true'} className="rounded" />
              Ready to Move
            </label>
            <button type="submit" className="btn-primary w-full">Apply Filters</button>
            <button type="button" onClick={clearFilters} className="btn-secondary w-full">Clear All</button>
          </form>
        </aside>

        <div className="flex-1">
          {loading ? <LoadingSpinner /> : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((p) => <PropertyCard key={p._id} property={p} />)}
              </div>
              {properties.length === 0 && (
                <div className="text-center py-16 text-gray-500">
                  <p className="text-lg">No properties found matching your criteria.</p>
                  <button onClick={clearFilters} className="btn-primary mt-4">Clear Filters</button>
                </div>
              )}
              <Pagination page={page} pages={pagination.pages || 1} onPageChange={(p) => setSearchParams({ ...filters, page: String(p) })} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
