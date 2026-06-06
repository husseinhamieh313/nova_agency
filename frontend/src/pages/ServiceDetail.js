import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Check, ArrowRight, Star, Clock, DollarSign, Users } from 'lucide-react';

const ServiceDetail = () => {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchService();
  }, [slug]);

  const fetchService = async () => {
    try {
      const res = await axios.get(`/public/services/${slug}`);
      setService(res.data);
    } catch (error) {
      toast.error('Service not found');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-nova-200 border-t-nova-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Service Not Found</h2>
          <Link to="/services" className="btn-primary">View All Services</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-slate-900 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/services" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors">
            <ArrowLeft className="w-5 h-5" /> Back to Services
          </Link>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="w-16 h-16 bg-gradient-to-br from-nova-500 to-accent-purple rounded-2xl flex items-center justify-center mb-6">
              <span className="text-3xl">{service.icon === 'share-2' ? '🔗' : service.icon === 'camera' ? '📷' : service.icon === 'trending-up' ? '📈' : service.icon === 'code' ? '💻' : service.icon === 'target' ? '🎯' : service.icon === 'aperture' ? '📸' : '⚡'}</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">{service.title}</h1>
            <p className="text-gray-400 text-lg max-w-2xl">{service.description}</p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">What We Offer</h2>
            <p className="text-gray-600 leading-relaxed mb-8">{service.long_description || service.description}</p>

            {service.features && Array.isArray(service.features) && (
              <div className="mb-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Key Features</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {service.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                      <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Check className="w-5 h-5 text-green-600" />
                      </div>
                      <span className="text-gray-700 font-medium">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 sticky top-24">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Service Details</h3>
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-nova-600" />
                  <div>
                    <p className="text-sm text-gray-500">Price Range</p>
                    <p className="font-semibold text-gray-900">{service.price_range}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-nova-600" />
                  <div>
                    <p className="text-sm text-gray-500">Delivery Time</p>
                    <p className="font-semibold text-gray-900">1-4 weeks</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-nova-600" />
                  <div>
                    <p className="text-sm text-gray-500">Team Size</p>
                    <p className="font-semibold text-gray-900">2-5 experts</p>
                  </div>
                </div>
              </div>
              <Link to="/contact" className="btn-primary w-full flex items-center justify-center gap-2">
                Get Started <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetail;