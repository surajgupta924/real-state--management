import { Link } from 'react-router-dom';
import { Building2, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => (
  <footer className="bg-slate-900 text-slate-300">
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="h-7 w-7 text-primary-400" />
            <span className="text-lg font-bold text-white">Smart Real Estate</span>
          </div>
          <p className="text-sm leading-relaxed">
            Your trusted partner for buying, selling, and managing properties with our smart CRM platform.
          </p>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/properties" className="hover:text-primary-400 transition">Browse Properties</Link></li>
            <li><Link to="/emi-calculator" className="hover:text-primary-400 transition">EMI Calculator</Link></li>
            <li><Link to="/register" className="hover:text-primary-400 transition">Register</Link></li>
            <li><Link to="/login" className="hover:text-primary-400 transition">Login</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Property Types</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/properties?propertyType=apartment" className="hover:text-primary-400 transition">Apartments</Link></li>
            <li><Link to="/properties?propertyType=villa" className="hover:text-primary-400 transition">Villas</Link></li>
            <li><Link to="/properties?propertyType=house" className="hover:text-primary-400 transition">Houses</Link></li>
            <li><Link to="/properties?propertyType=office" className="hover:text-primary-400 transition">Commercial</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Contact</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary-400" /> Mumbai, India</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary-400" /> +91 98765 43210</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary-400" /> info@smartrealestate.com</li>
          </ul>
        </div>
      </div>

      <div className="mt-10 border-t border-slate-800 pt-6 text-center text-sm">
        &copy; {new Date().getFullYear()} Smart Real Estate CRM. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
