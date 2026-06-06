import React from 'react';
import { motion } from 'framer-motion';
import { Target, Users, Award, Zap, Globe, Heart } from 'lucide-react';

const About = () => {
  const values = [
    { icon: Target, title: 'Results-Driven', desc: 'We focus on measurable outcomes that grow your business.' },
    { icon: Users, title: 'Client-Centric', desc: 'Your success is our priority. We work as an extension of your team.' },
    { icon: Award, title: 'Excellence', desc: 'We deliver top-tier quality in every project we undertake.' },
    { icon: Zap, title: 'Innovation', desc: 'Staying ahead of trends to give you a competitive edge.' },
  ];

  const team = [
    { name: 'hussein hamieh', role: 'CEO & Founder', color: 'from-nova-500 to-cyan-500' },
    { name: 'Sarah Chen', role: 'Creative Director', color: 'from-purple-500 to-pink-500' },
    { name: 'James Wilson', role: 'Lead Developer', color: 'from-orange-500 to-red-500' },
    { name: 'Emma Davis', role: 'Marketing Head', color: 'from-green-500 to-teal-500' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-slate-900 py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl lg:text-6xl font-bold text-white mb-6">
            About <span className="bg-gradient-to-r from-nova-400 to-accent-purple bg-clip-text text-transparent">NOVA</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-gray-400 max-w-2xl mx-auto text-lg">
            We're a team of passionate digital experts dedicated to transforming brands and driving growth.
          </motion.p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-20">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Founded in 2020, NOVA Agency started with a simple mission: help businesses thrive in the digital landscape. 
              What began as a small team of three has grown into a full-service digital agency serving clients worldwide.
            </p>
            <p className="text-gray-600 leading-relaxed">
              We combine creativity with data-driven strategies to deliver results that matter. Our approach is collaborative, 
              transparent, and always focused on your business goals.
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="grid grid-cols-2 gap-4">
            <div className="bg-nova-50 rounded-2xl p-6 text-center">
              <div className="text-3xl font-bold text-nova-600 mb-1">150+</div>
              <div className="text-gray-600">Clients</div>
            </div>
            <div className="bg-purple-50 rounded-2xl p-6 text-center">
              <div className="text-3xl font-bold text-purple-600 mb-1">320+</div>
              <div className="text-gray-600">Projects</div>
            </div>
            <div className="bg-green-50 rounded-2xl p-6 text-center">
              <div className="text-3xl font-bold text-green-600 mb-1">98%</div>
              <div className="text-gray-600">Satisfaction</div>
            </div>
            <div className="bg-orange-50 rounded-2xl p-6 text-center">
              <div className="text-3xl font-bold text-orange-600 mb-1">25+</div>
              <div className="text-gray-600">Countries</div>
            </div>
          </motion.div>
        </div>

        {/* Values */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Our Values</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div key={value.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
                <div className="w-14 h-14 bg-gradient-to-br from-nova-500 to-accent-purple rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <value.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-gray-600 text-sm">{value.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div>
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Meet Our Team</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member, index) => (
              <motion.div key={member.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
                <div className={`w-20 h-20 bg-gradient-to-br ${member.color} rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold`}>
                  {member.name.charAt(0)}
                </div>
                <h3 className="font-bold text-gray-900">{member.name}</h3>
                <p className="text-gray-500 text-sm">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;