import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { SlidersHorizontal } from 'lucide-react';
import { propertyApi, wishlistApi } from '../../api';
import PropertyCard from '../../components/property/PropertyCard';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { addToCompare } from '../../store/slices/compareSlice';
import { showToast } from '../../store/slices/uiSlice';
import { PROPERTY_TYPES } from '../../utils/constants';

const PropertiesPage = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const compareList = useSelector((state) => state.compare.properties);
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  const filters = {
    search: searchParams.get('search') || '',
    city: searchParams.get('city') || '',
    location: searchParams.get('location') || '',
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
    page: searchParams.get('page') || '1',
  };

  useEffect(() => {
    setLoading(true);
    propertyApi.getAll(filters)
      .then(({ data }) => {
        setProperties(data.data.properties);
        setPagination(data.data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [searchParams]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'buyer') {
      wishlistApi.get().then(({ data }) => {
        setWishlist(data.data.wishlist?.properties?.map((p) => p._id || p) || []);
      }).catch(() => {});
    }
  }, [isAuthenticated, user]);

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== 'page') params.delete('page');
    setSearchParams(params);
  };

  const handleWishlist = async (propertyId) => {
    if (!isAuthenticated) {
      dispatch(showToast({ message: 'Please login to save properties', type: 'error' }));
      return;
    }
    try {
      const { data } = await wishlistApi.toggle(propertyId);
      const ids = data.data.wishlist.properties.map((p) => p._id || p);
      setWishlist(ids);
      dispatch(showToast({ message: data.message, type: 'success' }));
    } catch {
      dispatch(showToast({ message: 'Failed to update wishlist', type: 'error' }));
    }
  };

  const handleCompare = (property) => {
    if (compareList.length >= 4 && !compareList.find((p) => p._id === property._id)) {
      dispatch(showToast({ message: 'Maximum 4 properties for comparison', type: 'error' }));
      return;
    }
    dispatch(addToCompare(property));
    dispatch(showToast({ message: 'Added to comparison', type: 'success' }));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Properties</h1>
          <p className="text-sm text-slate-500">{pagination.total} properties found</p>
        </div>
        <div className="flex gap-3">
          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="-createdAt">Newest First</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="-views">Most Viewed</option>
          </select>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        <aside className={`${showFilters ? 'block' : 'hidden'} lg:block w-full lg:w-72 shrink-0`}>
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 sticky top-24">
            <h3 className="font-semibold text-slate-900">Filters</h3>
            <input
              placeholder="Search..."
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input placeholder="City" value={filters.city} onChange={(e) => updateFilter('city', e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input placeholder="Location" value={filters.location} onChange={(e) => updateFilter('location', e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <select value={filters.propertyType} onChange={(e) => updateFilter('propertyType', e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="">Property Type</option>
              {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <select value={filters.listingType} onChange={(e) => updateFilter('listingType', e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="">Sale / Rent</option>
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Min Price" type="number" value={filters.minPrice} onChange={(e) => updateFilter('minPrice', e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              <input placeholder="Max Price" type="number" value={filters.maxPrice} onChange={(e) => updateFilter('maxPrice', e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={filters.bedrooms} onChange={(e) => updateFilter('bedrooms', e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                <option value="">Bedrooms</option>
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+ Beds</option>)}
              </select>
              <select value={filters.bathrooms} onChange={(e) => updateFilter('bathrooms', e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                <option value="">Bathrooms</option>
                {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+ Baths</option>)}
              </select>
            </div>
            <select value={filters.furnished} onChange={(e) => updateFilter('furnished', e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="">Furnished Status</option>
              <option value="furnished">Furnished</option>
              <option value="semi-furnished">Semi-Furnished</option>
              <option value="unfurnished">Unfurnished</option>
            </select>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={filters.readyToMove === 'true'} onChange={(e) => updateFilter('readyToMove', e.target.checked ? 'true' : '')} className="rounded" />
              Ready to Move
            </label>
            <button onClick={() => setSearchParams({})} className="w-full rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
              Clear Filters
            </button>
          </div>
        </aside>

        <div className="flex-1">
          {loading ? (
            <LoadingSpinner />
          ) : properties.length === 0 ? (
            <div className="text-center py-16 text-slate-500">No properties found. Try adjusting your filters.</div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {properties.map((property) => (
                  <PropertyCard
                    key={property._id}
                    property={property}
                    onWishlist={handleWishlist}
                    onCompare={handleCompare}
                    isWishlisted={wishlist.includes(property._id)}
                    isCompared={compareList.some((p) => p._id === property._id)}
                  />
                ))}
              </div>
              <Pagination page={pagination.page} pages={pagination.pages} onPageChange={(p) => updateFilter('page', String(p))} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertiesPage;
