import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { X, Bed, Bath, Maximize } from 'lucide-react';
import { removeFromCompare, clearCompare } from '../../store/slices/compareSlice';
import { formatPrice } from '../../utils/constants';

export default function ComparePage() {
  const dispatch = useDispatch();
  const { properties } = useSelector((s) => s.compare);

  if (properties.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="section-title">Property Comparison</h1>
        <p className="text-gray-500 mt-4">Add up to 4 properties to compare side by side.</p>
        <Link to="/properties" className="btn-primary mt-6 inline-block">Browse Properties</Link>
      </div>
    );
  }

  const rows = [
    { label: 'Price', key: 'price', render: (p) => formatPrice(p.price) },
    { label: 'Type', key: 'propertyType', render: (p) => p.propertyType },
    { label: 'Listing', key: 'listingType', render: (p) => p.listingType },
    { label: 'Bedrooms', key: 'bedrooms', render: (p) => p.bedrooms },
    { label: 'Bathrooms', key: 'bathrooms', render: (p) => p.bathrooms },
    { label: 'Area', key: 'area', render: (p) => `${p.area} ${p.areaUnit}` },
    { label: 'Furnished', key: 'furnished', render: (p) => p.furnished },
    { label: 'City', key: 'city', render: (p) => p.address?.city },
    { label: 'Ready to Move', key: 'readyToMove', render: (p) => p.readyToMove ? 'Yes' : 'No' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 overflow-x-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="section-title">Compare Properties</h1>
        <button onClick={() => dispatch(clearCompare())} className="btn-secondary text-sm">Clear All</button>
      </div>
      <table className="w-full min-w-[600px]">
        <thead>
          <tr>
            <th className="text-left p-4 bg-gray-50 rounded-tl-lg" />
            {properties.map((p) => (
              <th key={p._id} className="p-4 bg-gray-50 min-w-[200px]">
                <div className="relative">
                  <button onClick={() => dispatch(removeFromCompare(p._id))} className="absolute -top-2 -right-2 p-1 bg-red-100 text-red-600 rounded-full" aria-label="Remove">
                    <X className="w-4 h-4" />
                  </button>
                  <img src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=300'} alt={p.title} className="w-full h-32 object-cover rounded-lg mb-2" />
                  <Link to={`/properties/${p._id}`} className="font-semibold text-sm hover:text-primary-600 line-clamp-2">{p.title}</Link>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b">
              <td className="p-4 font-medium text-gray-600">{row.label}</td>
              {properties.map((p) => (
                <td key={p._id} className="p-4 text-center capitalize">{row.render(p)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
