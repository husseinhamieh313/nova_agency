import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import useMeta from '../lib/useMeta';
import { useSite } from '../data/site';
import Prop, { Rocket } from '../components/Prop';
import Field from '../components/Field';
import RevealHeading from '../components/RevealHeading';

const empty = { name: '', email: '', phone: '', subject: '', message: '' };

// Plays once when a message is sent.
const Liftoff = () => (
  <div className="pointer-events-none absolute inset-0" aria-hidden="true">
    <Rocket className="liftoff absolute bottom-[6%] left-[64%] h-[46%]" />
    <Prop name="smoke" eager className="liftoff-smoke absolute aspect-[1360/353] -bottom-6 left-[-10%] w-[120%] max-w-none" />
  </div>
);

const Contact = () => {
  const site = useSite();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ ...empty, subject: params.get('service') || '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent
  const [error, setError] = useState('');
  useMeta('Start a project | NOVA Agency', 'Tell NOVA Agency what you are launching. We reply within 24 hours.');

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setError('');
    try {
      await axios.post('/public/contact', form);
      setForm(empty);
      setStatus('sent');
    } catch (err) {
      setError(
        err.response?.status === 429
          ? 'Too many messages in a short time. Wait a few minutes and send it again.'
          : `Your message wasn’t sent. Check your connection and try again, or email ${site.email}.`
      );
      setStatus('idle');
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="bg-nova-400 px-5 pb-12 pt-28 sm:px-8 lg:pb-16 lg:pl-[max(2rem,calc((100vw-1400px)/2+2rem))] lg:pr-12 lg:pt-36">
        <div className="lg:sticky lg:top-28">
          <RevealHeading as="h1" className="text-[clamp(2.75rem,6vw,5.5rem)]">
            Tell us what you’re launching.
          </RevealHeading>
          <p className="mt-6 text-lg sm:text-xl">We reply within 24 hours.</p>
          <dl className="mt-12 grid gap-x-8 gap-y-6 text-lg sm:grid-cols-2">
            <div>
              <dt className="font-normal">Email</dt>
              <dd>
                <a href={`mailto:${site.email}`} className="text-link inline-block break-all py-1">{site.email}</a>
                <br />
                <a href={`mailto:${site.supportEmail}`} className="text-link inline-block break-all py-1">{site.supportEmail}</a>
              </dd>
            </div>
            <div>
              <dt className="font-normal">Phone</dt>
              <dd>
                <a href={site.phoneHref} className="text-link inline-block py-1">{site.phone}</a>
              </dd>
            </div>
            <div>
              <dt className="font-normal">Location</dt>
              <dd className="font-semibold">{site.location}</dd>
            </div>
            <div>
              <dt className="font-normal">Hours</dt>
              {site.hours.map((line) => (
                <dd key={line} className="font-semibold">{line}</dd>
              ))}
            </div>
          </dl>
        </div>
      </div>

      <div className="px-5 py-12 sm:px-8 lg:pb-24 lg:pl-12 lg:pr-[max(2rem,calc((100vw-1400px)/2+2rem))] lg:pt-36">
          {status === 'sent' ? (
            <div role="status" className="relative min-h-[560px] overflow-clip bg-nova-400 p-8 sm:p-12">
              <Liftoff />
              <h2 className="display text-4xl sm:text-5xl">Message sent.</h2>
              <p className="relative mb-8 mt-4 max-w-[44ch] text-lg">
                It’s with the team now. Expect a reply by email within 24 hours.
              </p>
              <button type="button" onClick={() => setStatus('idle')} className="btn btn-black">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Name" name="name" autoComplete="name" maxLength={100} value={form.name} onChange={onChange} />
                <Field label="Email" name="email" type="email" autoComplete="email" maxLength={100} value={form.email} onChange={onChange} />
                <Field label="Phone" name="phone" type="tel" autoComplete="tel" maxLength={20} optional value={form.phone} onChange={onChange} />
                <Field label="What do you need?" name="subject" maxLength={200} value={form.subject} onChange={onChange} />
              </div>
              <Field label="Tell us about it" name="message" as="textarea" rows={7} value={form.message} onChange={onChange} />
              {error && (
                <p role="alert" className="border-2 border-red-700 p-4 font-medium text-red-700">
                  {error}
                </p>
              )}
              <button type="submit" disabled={status === 'sending'} className="btn btn-black btn-on-white w-full text-lg sm:w-auto">
                {status === 'sending' ? 'Sending' : 'Send message'}
              </button>
            </form>
          )}
      </div>
    </div>
  );
};

export default Contact;
