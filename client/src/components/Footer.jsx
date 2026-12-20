import { Link } from 'react-router-dom';
import { Box } from 'lucide-react';
import siteConfig from '../config/siteConfig';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 text-white font-bold text-lg mb-2">
              <Box className="w-5 h-5 text-brand-secondary" />
              <span>{siteConfig.brandName}</span>
            </div>
            <p className="text-sm text-gray-400">{siteConfig.brandTagline}</p>
            <p className="text-xs text-gray-500 mt-3">{siteConfig.businessHours}</p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Catalog Home
                </Link>
              </li>
              <li>
                <Link to="/customization" className="hover:text-white transition-colors">
                  Custom 3D Printing
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact & Studio Address
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">
              Studio Address
            </h4>
            <p className="text-sm text-gray-400">
              {siteConfig.address.line1}, {siteConfig.address.line2}
              <br />
              {siteConfig.address.city}, {siteConfig.address.state} - {siteConfig.address.pincode}
            </p>
            <p className="text-sm text-gray-400 mt-2">Phone: {siteConfig.supportPhone}</p>
            <p className="text-sm text-gray-400 mt-1">Email: {siteConfig.supportEmail}</p>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} {siteConfig.brandName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
