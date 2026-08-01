import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowRight, TrendingUp, Users, Award, Globe, 
  Share2, Camera, Code, Target, Palette, Zap, BarChart3
} from 'lucide-react';
import axios from 'axios';

const Home = () => {
  const [stats, setStats] = useState({ users: 0, projects: 0, revenue: 0 });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/public/services');
      // Using mock stats for display while real endpoint response is available
      setStats({ users: 150, projects: 320, revenue: 2500000 });
    } catch (error) {
      console.error('Stats fetch error:', error);
    }
  };

  const services = [
    { icon: Share2, title: 'Social Media', desc: 'Strategic content & engagement', color: 'from-blue-500 to-cyan-500', link: '/services/social-media' },
    { icon: Camera, title: 'Content Creation', desc: 'Visual storytelling that converts', color: 'from-purple-500 to-pink-500', link: '/services/content-creation' },
    { icon: BarChart3, title: 'Digital Marketing', desc: 'Data-driven growth campaigns', color: 'from-orange-500 to-red-500', link: '/services/digital-marketing' },
    { icon: Code, title: 'Web Development', desc: 'Custom websites & applications', color: 'from-green-500 to-teal-500', link: '/services/web-development' },
    { icon: Target, title: 'Brand Strategy', desc: 'Identity that stands out', color: 'from-indigo-500 to-purple-500', link: '/services/brand-strategy' },
    { icon: Palette, title: 'Photography', desc: 'Professional visual content', color: 'from-pink-500 to-rose-500', link: '/services/photography' },
  ];

  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-slate-900">
        {/* Background Effects */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-nova-500/20 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent-purple/20 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-nova-400/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-nova-500/10 border border-nova-500/20 rounded-full text-nova-400 text-sm font-medium mb-6">
                <Zap className="w-4 h-4" />
                Digital Growth Partner
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white leading-tight mb-6">
                We Build{' '}
                <span className="bg-gradient-to-r from-nova-400 to-accent-purple bg-clip-text text-transparent">
                  Digital Success
                </span>
              </h1>
              <p className="text-lg text-gray-400 mb-8 max-w-lg leading-relaxed">
                From social media mastery to cutting-edge web development, we transform your brand into a digital powerhouse that captures attention and drives results.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/services" className="btn-primary inline-flex items-center gap-2">
                  Explore Services
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/contact" className="px-6 py-3 border border-gray-600 text-white rounded-xl hover:bg-white/5 transition-all">
                  Get in Touch
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-nova-500 to-accent-purple rounded-3xl opacity-20 blur-2xl"></div>
                <div className="relative bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-700/50 rounded-2xl p-4">
                      <div className="text-3xl font-bold text-white mb-1">150+</div>
                      <div className="text-sm text-gray-400">Happy Clients</div>
                    </div>
                    <div className="bg-slate-700/50 rounded-2xl p-4">
                      <div className="text-3xl font-bold text-white mb-1">320+</div>
                      <div className="text-sm text-gray-400">Projects Done</div>
                    </div>
                    <div className="bg-slate-700/50 rounded-2xl p-4">
                      <div className="text-3xl font-bold text-white mb-1">98%</div>
                      <div className="text-sm text-gray-400">Success Rate</div>
                    </div>
                    <div className="bg-slate-700/50 rounded-2xl p-4">
                      <div className="text-3xl font-bold text-white mb-1">24/7</div>
                      <div className="text-sm text-gray-400">Support</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            <h2 className="text-3xl lg:text-5xl font-bold text-gray-900 mb-4">
              Our <span className="gradient-text">Services</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Comprehensive digital solutions tailored to elevate your brand and accelerate growth
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {services.map((service, index) => (
              <motion.div
                key={service.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={service.link} className="block group">
                  <div className="bg-gray-50 rounded-2xl p-8 card-hover border border-gray-100 h-full">
                    <div className={`w-14 h-14 bg-gradient-to-br ${service.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                      <service.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{service.title}</h3>
                    <p className="text-gray-600 mb-4">{service.desc}</p>
                    <div className="flex items-center text-nova-600 font-medium text-sm">
                      Learn More <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Users, value: '150+', label: 'Active Clients' },
              { icon: TrendingUp, value: '320+', label: 'Projects Completed' },
              { icon: Award, value: '98%', label: 'Client Satisfaction' },
              { icon: Globe, value: '25+', label: 'Countries Served' },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <stat.icon className="w-8 h-8 text-nova-400 mx-auto mb-4" />
                <div className="text-3xl lg:text-4xl font-bold text-white mb-2">{stat.value}</div>
                <div className="text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-gradient-to-br from-nova-600 to-accent-purple rounded-3xl p-8 lg:p-16 overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>

            <div className="relative text-center">
              <h2 className="text-3xl lg:text-5xl font-bold text-white mb-6">
                Ready to Grow Your Brand?
              </h2>
              <p className="text-nova-100 max-w-2xl mx-auto mb-8 text-lg">
                Let's create something extraordinary together. Our team is ready to transform your digital presence.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link to="/contact" className="bg-white text-nova-700 px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-all shadow-lg">
                  Start a Project
                </Link>
                <Link to="/portfolio" className="border-2 border-white text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/10 transition-all">
                  View Our Work
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;