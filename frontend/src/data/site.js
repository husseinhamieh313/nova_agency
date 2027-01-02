import { useMemo } from 'react';
import { useContent } from './content';

// Facts about the agency that appear in more than one place. Edit them in the
// dashboard under Site details; these are shown until something is saved there.
export const siteDefaults = {
  email: 'hello@novaagency.com',
  supportEmail: 'support@novaagency.com',
  phone: '+961 76 917 014',
  location: 'We work remotely',
  hours: ['Monday to Friday, 9:00 to 18:00', 'Saturday, 10:00 to 16:00'],

  // Shown on the About page once there are real figures, such as 40 / projects delivered.
  stats: [],

  team: [
    { name: 'Hussein Hamieh', role: 'CEO and founder' },
  ],
};

export const useSite = () => {
  const { data } = useContent('site');
  return useMemo(() => {
    const merged = { ...siteDefaults, ...data };
    return { ...merged, phoneHref: `tel:${merged.phone.replace(/[^\d+]/g, '')}` };
  }, [data]);
};
