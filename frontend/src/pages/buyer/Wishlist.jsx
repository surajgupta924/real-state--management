import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchWishlist } from '../../store/slices/wishlistSlice';
import PropertyCard from '../../components/common/PropertyCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Link } from 'react-router-dom';

export default function WishlistPage() {
  const dispatch = useDispatch();
  const items = useSelector((s) => s.wishlist.items);

  useEffect(() => { dispatch(fetchWishlist()); }, [dispatch]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Wishlist</h1>
      {items.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500">Your wishlist is empty.</p>
          <Link to="/properties" className="btn-primary mt-4 inline-block">Browse Properties</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((p) => <PropertyCard key={p._id} property={p} />)}
        </div>
      )}
    </div>
  );
}
