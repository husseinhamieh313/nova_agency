import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { ExternalLink, Image as ImageIcon } from 'lucide-react';

const Portfolio = () => {
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const fetchPortfolio = async () => {
    try {
      const res = await axios.get('/public/portfolio');
      setPortfolio(res.data);
    } catch (error) {
      console.error('Portfolio fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [...new Set(portfolio.map(p => p.category))];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-slate-900 py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl lg:text-6xl font-bold text-white mb-6">
            Our <span className="bg-gradient-to-r from-nova-400 to-accent-purple bg-clip-text text-transparent">Portfolio</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-gray-400 max-w-2xl mx-auto text-lg">
            Explore our latest work and see how we help brands shine online.
          </motion.p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolio.map((item, index) => (
            <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }}
              className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all">
              <div className="aspect-video bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center relative overflow-hidden">
                <ImageIcon className="w-12 h-12 text-slate-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                {item.project_url && (
                  <a href={item.project_url} target="_blank" rel="noopener noreferrer"
                    className="absolute bottom-4 right-4 p-2 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <ExternalLink className="w-5 h-5 text-gray-700" />
                  </a>
                )}
              </div>
              <div className="p-6">
                <span className="text-xs font-semibold text-nova-600 uppercase tracking-wider">{item.category}</span>
                <h3 className="font-bold text-gray-900 text-lg mt-2 mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.description}</p>
                {item.client_name && <p className="text-sm text-gray-500 mt-3">Client: {item.client_name}</p>}
              </div>
            </motion.div>
          ))}
          {portfolio.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-500">
              <ImageIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg">Portfolio items coming soon</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Portfolio;