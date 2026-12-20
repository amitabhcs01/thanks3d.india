import {
  MapPin,
  Navigation,
  Instagram,
  Facebook,
  Youtube,
  MessageCircle,
  Phone,
  Mail,
  Clock,
} from 'lucide-react';
import siteConfig from '../config/siteConfig';

const Contact = () => {
  const socials = [
    {
      name: 'Instagram',
      handle: 'Follow our latest 3D prints',
      url: siteConfig.socialLinks.instagram,
      icon: Instagram,
      color: 'from-pink-500 to-rose-500',
    },
    {
      name: 'Facebook',
      handle: 'Join our community',
      url: siteConfig.socialLinks.facebook,
      icon: Facebook,
      color: 'from-blue-600 to-blue-700',
    },
    {
      name: 'YouTube',
      handle: 'Watch 3D printing timelapses',
      url: siteConfig.socialLinks.youtube,
      icon: Youtube,
      color: 'from-red-600 to-red-700',
    },
    {
      name: 'WhatsApp',
      handle: 'Instant chat & support',
      url: siteConfig.socialLinks.whatsapp,
      icon: MessageCircle,
      color: 'from-emerald-500 to-emerald-600',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
          Contact &amp; Studio Support
        </h1>
        <p className="text-gray-600 mt-2 text-sm sm:text-base">
          Connect with us on social media, message us on WhatsApp, or visit our 3D printing studio.
        </p>
      </div>

      {/* Social Media Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {socials.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.name}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-lg transition-all flex items-center gap-4"
            >
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}
              >
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 group-hover:text-brand-primary transition-colors">
                  {item.name}
                </h3>
                <p className="text-xs text-gray-500">{item.handle}</p>
              </div>
            </a>
          );
        })}
      </div>

      {/* Interactive Map-Style Address Card */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-5">
        {/* Left: Formatted Address & Direct Contact */}
        <div className="lg:col-span-2 p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-gray-50 to-white border-b lg:border-b-0 lg:border-r border-gray-200">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-50 text-brand-primary text-xs font-bold">
              <MapPin className="w-3.5 h-3.5" />
              Visit Our Studio
            </div>

            <div>
              <h2 className="text-2xl font-extrabold text-gray-900">{siteConfig.brandName}</h2>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                {siteConfig.address.line1}
                <br />
                {siteConfig.address.line2}
                <br />
                {siteConfig.address.city}, {siteConfig.address.state} -{' '}
                {siteConfig.address.pincode}
                <br />
                {siteConfig.address.country}
              </p>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-gray-200 text-sm text-gray-700">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-primary" />
                <span>{siteConfig.supportPhone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-primary" />
                <span>{siteConfig.supportEmail}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-brand-primary" />
                <span>{siteConfig.businessHours}</span>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <a
              href={siteConfig.address.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-primary hover:bg-purple-800 text-white font-bold text-sm shadow-md transition-colors"
            >
              <Navigation className="w-4 h-4" />
              Get Directions on Google Maps
            </a>
          </div>
        </div>

        {/* Right: Embedded Google Map */}
        <div className="lg:col-span-3 min-h-[340px] bg-gray-100 relative">
          <iframe
            title="Studio Location Map"
            src={siteConfig.address.mapEmbedUrl}
            className="w-full h-full min-h-[340px] border-0"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
};

export default Contact;
