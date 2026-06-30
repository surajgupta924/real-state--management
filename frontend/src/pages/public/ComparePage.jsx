import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { X, GitCompare } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { removeFromCompare, clearCompare } from '../../store/slices/compareSlice';
import { formatPrice, getPrimaryImage } from '../../utils/constants';

const ComparePage = () => {
  const dispatch = useDispatch();
  const properties = useSelector((state) => state.compare.properties);

  if (properties.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <GitCompare className="mx-auto h-16 w-16 text-slate-300" />
        <h2 className="mt-4 text-xl font-semibold text-slate-900">No Properties to Compare</h2>
        <p className="mt-2 text-slate-500">Add up to 4 properties from the listings page to compare them.</p>
        <Link to="/properties" className="mt-6 inline-block rounded-lg bg-primary-600 px-6 py-3 font-medium text-white hover:bg-primary-700">
          Browse Properties
        </Link>
      </div>
    );
  }

  const fields = [
    { key: 'price', label: 'Price', render: (p) => formatPrice(p.price, p.listingType) },
    { key: 'propertyType', label: 'Type', render: (p) => p.propertyType },
    { key: 'bedrooms', label: 'Bedrooms', render: (p) => p.bedrooms },
    { key: 'bathrooms', label: 'Bathrooms', render: (p) => p.bathrooms },
    { key: 'area', label: 'Area', render: (p) => `${p.area} sqft` },
    { key: 'furnished', label: 'Furnished', render: (p) => p.furnished },
    { key: 'readyToMove', label: 'Ready to Move', render: (p) => p.readyToMove ? 'Yes' : 'No' },
    { key: 'city', label: 'City', render: (p) => p.address?.city },
    { key: 'listingType', label: 'Listing', render: (p) => p.listingType },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Compare Properties</h1>
        <button onClick={() => dispatch(clearCompare())} className="text-sm text-red-600 hover:text-red-700 font-medium">Clear All</button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse">
          <thead>
            <tr>
              <th className="p-4 text-left text-sm font-medium text-slate-500 bg-slate-50 rounded-tl-lg">Feature</th>
              {properties.map((p) => (
                <th key={p._id} className="p-4 bg-slate-50 min-w-[200px]">
                  <div className="relative">
                    <button onClick={() => dispatch(removeFromCompare(p._id))} className="absolute -top-1 -right-1 text-slate-400 hover:text-red-500">
                      <X className="h-4 w-4" />
                    </button>
                    <img src={getPrimaryImage(p)} alt={p.title} className="h-32 w-full object-cover rounded-lg" />
                    <Link to={`/properties/${p._id}`} className="mt-2 block text-sm font-semibold text-slate-900 hover:text-primary-600 line-clamp-2">{p.title}</Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields.map(({ key, label, render }) => (
              <tr key={key} className="border-t border-slate-200">
                <td className="p-4 text-sm font-medium text-slate-600 bg-white">{label}</td>
                {properties.map((p) => (
                  <td key={p._id} className="p-4 text-sm text-slate-900 text-center bg-white capitalize">{render(p)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComparePage;
