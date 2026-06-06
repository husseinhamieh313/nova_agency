import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { ArrowRight, Check, Loader } from 'lucide-react';

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const res = await axios.get('/public/services');
      setServices(res.data);
    } catch (error) {
      console.error('Services fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const iconMap = {
    'share-2': 'Share2',
    'camera': 'Camera',
    'trending-up': 'TrendingUp',
    'code': 'Code',
    'target': 'Target',
    'aperture': 'Aperture',
    'briefcase': 'Briefcase'
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-8 h-8 animate-spin text-nova-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-slate-900 py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl lg:text-6xl font-bold text-white mb-6"
          >
            Our <span className="bg-gradient-to-r from-nova-400 to-accent-purple bg-clip-text text-transparent">Services</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-400 max-w-2xl mx-auto text-lg"
          >
            Comprehensive digital solutions designed to elevate your brand and drive measurable results
          </motion.p>
        </div>
      </div>

      {/* Services Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 pb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {services.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Link to={`/services/${service.slug}`} className="block group">
                <div className="bg-white rounded-2xl p-8 shadow-lg card-hover border border-gray-100 h-full">
                  <div className="w-14 h-14 bg-gradient-to-br from-nova-500 to-accent-purple rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <span className="text-2xl">{service.icon === 'share-2' ? '🔗' : service.icon === 'camera' ? '📷' : service.icon === 'trending-up' ? '📈' : service.icon === 'code' ? '💻' : service.icon === 'target' ? '🎯' : service.icon === 'aperture' ? '📸' : '⚡'}</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{service.title}</h3>
                  <p className="text-gray-600 mb-4">{service.description}</p>

                  {service.features && Array.isArray(service.features) && (
                    <ul className="space-y-2 mb-6">
                      {service.features.slice(0, 3).map((feature, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                          <Check className="w-4 h-4 text-green-500" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-nova-600 font-semibold">{service.price_range}</span>
                    <span className="flex items-center text-nova-600 font-medium text-sm">
                      Details <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Services;