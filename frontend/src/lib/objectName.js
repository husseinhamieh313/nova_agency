const services = ['social-media', 'content-creation', 'digital-marketing', 'web-development', 'brand-strategy', 'photography'];

const aliases = {
  branding: 'brand-strategy',
  'web-dev': 'web-development',
  web: 'web-development',
  marketing: 'digital-marketing',
  content: 'content-creation',
  photo: 'photography',
};

// Portfolio categories and service slugs both resolve to one of the six services
// that have pictures. Anything else gets the brand one.
const objectName = (key) => {
  const slug = String(key || '').toLowerCase();
  return services.includes(slug) ? slug : aliases[slug] || 'brand-strategy';
};

export default objectName;
