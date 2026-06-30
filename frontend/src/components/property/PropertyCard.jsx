import { Link } from 'react-router-dom';
import { Bed, Bath, Maximize, MapPin, Heart, GitCompare } from 'lucide-react';
import { formatPrice, getPrimaryImage } from '../../utils/constants';

const PropertyCard = ({ property, onWishlist, onCompare, isWishlisted, isCompared, showActions = true }) => {
  const image = getPrimaryImage(property);

  return (
    <div className="group overflow-hidden rounded-xl bg-white shadow-sm border border-slate-200 hover:shadow-md transition">
      <Link to={`/properties/${property._id}`} className="relative block aspect-[4/3] overflow-hidden">
        <img
          src={image}
          alt={property.title}
          className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
        />
        {property.isFeatured && (
          <span className="absolute top-3 left-3 rounded-full bg-primary-600 px-2.5 py-1 text-xs font-medium text-white">
            Featured
          </span>
        )}
        <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-primary-700 capitalize">
          {property.listingType}
        </span>
      </Link>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/properties/${property._id}`}>
            <h3 className="font-semibold text-slate-900 line-clamp-1 hover:text-primary-600">{property.title}</h3>
          </Link>
          <p className="text-lg font-bold text-primary-600 whitespace-nowrap">
            {formatPrice(property.price, property.listingType)}
          </p>
        </div>

        <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
          <MapPin className="h-3.5 w-3.5" />
          {property.address?.location}, {property.address?.city}
        </p>

        <div className="mt-3 flex items-center gap-4 text-sm text-slate-600">
          {property.bedrooms > 0 && (
            <span className="flex items-center gap-1"><Bed className="h-4 w-4" /> {property.bedrooms}</span>
          )}
          {property.bathrooms > 0 && (
            <span className="flex items-center gap-1"><Bath className="h-4 w-4" /> {property.bathrooms}</span>
          )}
          <span className="flex items-center gap-1"><Maximize className="h-4 w-4" /> {property.area} sqft</span>
        </div>

        {showActions && (
          <div className="mt-4 flex gap-2">
            {onWishlist && (
              <button
                onClick={() => onWishlist(property._id)}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-medium transition ${
                  isWishlisted ? 'border-red-200 bg-red-50 text-red-600' : 'border-slate-200 text-slate-600 hover:border-red-200 hover:text-red-600'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
                {isWishlisted ? 'Saved' : 'Save'}
              </button>
            )}
            {onCompare && (
              <button
                onClick={() => onCompare(property)}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg border py-2 text-sm font-medium transition ${
                  isCompared ? 'border-primary-200 bg-primary-50 text-primary-600' : 'border-slate-200 text-slate-600 hover:border-primary-200 hover:text-primary-600'
                }`}
              >
                <GitCompare className="h-4 w-4" />
                Compare
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyCard;
