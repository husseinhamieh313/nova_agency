import { useEffect, useState } from 'react';
import axios from 'axios';

// Mirrors the seed rows in database/nova_schema.sql, so the public pages still
// have content while the API is loading or unreachable.
export const defaultServices = [
  {
    slug: 'social-media',
    title: 'Social Media Management',
    description: 'Grow your brand across all platforms with strategic content and engagement.',
    long_description:
      'We plan the calendar, create the posts, answer the comments and report on what worked, so your channels stay active while you run the business.',
    features: ['Content Strategy', 'Daily Posting', 'Community Management', 'Analytics Reports', 'Hashtag Research', 'Influencer Outreach'],
    price_range: '$500 - $2,000/mo',
  },
  {
    slug: 'content-creation',
    title: 'Content Creation',
    description: 'High-quality visual and written content that tells your brand story.',
    long_description:
      'From blog posts to video production. Our creative team handles photography, videography, graphic design and copywriting.',
    features: ['Photography', 'Videography', 'Graphic Design', 'Copywriting', 'Video Editing', 'Animation'],
    price_range: '$300 - $1,500/project',
  },
  {
    slug: 'digital-marketing',
    title: 'Digital Marketing',
    description: 'Data-driven marketing campaigns that convert visitors into customers.',
    long_description:
      'SEO, paid ads, email and conversion work planned together, with tracking in place so you can see what each channel returns.',
    features: ['SEO Optimization', 'Google Ads', 'Facebook Ads', 'Email Campaigns', 'Conversion Tracking', 'A/B Testing'],
    price_range: '$1,000 - $5,000/mo',
  },
  {
    slug: 'web-development',
    title: 'Web Development',
    description: 'Custom websites and web applications built for performance and scale.',
    long_description:
      'From landing pages to full web applications. Our developers work in React and Node.js.',
    features: ['Custom Websites', 'E-commerce', 'Web Applications', 'API Integration', 'Performance Optimization', 'Maintenance'],
    price_range: '$2,000 - $10,000/project',
  },
  {
    slug: 'brand-strategy',
    title: 'Brand Strategy',
    description: 'Build a memorable brand identity that stands out in the market.',
    long_description:
      'We define your voice, your visual identity and your position in the market, then write it down in guidelines your whole team can use.',
    features: ['Brand Identity', 'Logo Design', 'Brand Guidelines', 'Market Research', 'Competitor Analysis', 'Brand Voice'],
    price_range: '$1,500 - $5,000/project',
  },
  {
    slug: 'photography',
    title: 'Photography',
    description: 'Professional photography services for products, events, and portraits.',
    long_description:
      'Product photography, corporate events, headshots and lifestyle shoots, edited and ready to publish.',
    features: ['Product Photography', 'Event Coverage', 'Corporate Headshots', 'Lifestyle Shoots', 'Photo Editing', 'Drone Photography'],
    price_range: '$400 - $2,000/session',
  },
];

export function useServices() {
  const [services, setServices] = useState(defaultServices);

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get('/public/services', { signal: controller.signal })
      .then(({ data }) => {
        if (Array.isArray(data) && data.length) setServices(data);
      })
      .catch(() => {}); // the defaults stay on screen
    return () => controller.abort();
  }, []);

  return services;
}

export function usePortfolio() {
  const [state, setState] = useState({ items: [], loading: true });

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get('/public/portfolio', { signal: controller.signal })
      .then(({ data }) => setState({ items: Array.isArray(data) ? data : [], loading: false }))
      .catch((error) => {
        if (!axios.isCancel(error)) setState({ items: [], loading: false });
      });
    return () => controller.abort();
  }, []);

  return state;
}
