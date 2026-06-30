import { Link } from 'react-router-dom';
import { Bed, Bath, Maximize, MapPin, Heart, GitCompare } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { formatPrice } from '../../utils/constants';
import { toggleWishlistItem } from '../../store/slices/wishlistSlice';
import { addToCompare } from '../../store/slices/compareSlice';

export default function PropertyCard({ property, showActions = true }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const wishlistItems = useSelector((s) => s.wishlist.items);
  const isWishlisted = wishlistItems.some((p) => p._id === property._id);
  const primaryImage = property.images?.find((i) => i.isPrimary)?.url || property.images?.[0]?.url || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600';

  return (
    <div className="card overflow-hidden group hover:shadow-lg transition-shadow">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img src={primaryImage} alt={property.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        {property.isFeatured && (
          <span className="absolute top-3 left-3 bg-accent-500 text-white text-xs font-semibold px-2 py-1 rounded">Featured</span>
        )}
        <span className="absolute top-3 right-3 bg-primary-600 text-white text-xs font-semibold px-2 py-1 rounded capitalize">{property.listingType}</span>
        {showActions && user?.role === 'buyer' && (
          <div className="absolute bottom-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => { e.preventDefault(); dispatch(toggleWishlistItem(property._id)); }}
              className={`p-2 rounded-full ${isWishlisted ? 'bg-red-500 text-white' : 'bg-white text-gray-600'} shadow`}
              aria-label="Toggle wishlist"
            >
              <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
            <button
              onClick={(e) => { e.preventDefault(); dispatch(addToCompare(property)); }}
              className="p-2 rounded-full bg-white text-gray-600 shadow"
              aria-label="Add to compare"
            >
              <GitCompare className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
      <Link to={`/properties/${property._id}`} className="block p-4">
        <p className="text-primary-600 font-bold text-lg">{formatPrice(property.price)}</p>
        <h3 className="font-semibold text-gray-900 mt-1 line-clamp-1">{property.title}</h3>
        <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
          <MapPin className="w-3.5 h-3.5" /> {property.address?.city}{property.address?.location ? `, ${property.address.location}` : ''}
        </p>
        <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
          {property.bedrooms > 0 && <span className="flex items-center gap-1"><Bed className="w-4 h-4" /> {property.bedrooms} Beds</span>}
          {property.bathrooms > 0 && <span className="flex items-center gap-1"><Bath className="w-4 h-4" /> {property.bathrooms} Baths</span>}
          <span className="flex items-center gap-1"><Maximize className="w-4 h-4" /> {property.area} {property.areaUnit}</span>
        </div>
      </Link>
    </div>
  );
}
