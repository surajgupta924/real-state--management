import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { wishlistApi } from '../../api';
import PropertyCard from '../../components/property/PropertyCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { showToast } from '../../store/slices/uiSlice';

const WishlistPage = () => {
  const dispatch = useDispatch();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = () => {
    wishlistApi.get()
      .then(({ data }) => setProperties(data.data.wishlist?.properties || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchWishlist(); }, []);

  const handleRemove = async (propertyId) => {
    await wishlistApi.toggle(propertyId);
    dispatch(showToast({ message: 'Removed from wishlist', type: 'success' }));
    fetchWishlist();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-900 mb-6">My Wishlist</h2>
      {properties.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <p>No saved properties yet.</p>
          <Link to="/properties" className="mt-4 inline-block text-primary-600 font-medium">Browse Properties</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((p) => (
            <PropertyCard key={p._id} property={p} onWishlist={handleRemove} isWishlisted showActions />
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
