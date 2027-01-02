import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ScrollTrigger } from '../lib/gsap';
import { useSite } from '../data/site';
import { useServices } from '../data/services';
import { dashboardPath } from '../lib/roles';
import FlareWord from './FlareWord';
import Logo from './Logo';
import Launch from './Launch';

const navLinks = [
  { path: '/services', label: 'Services' },
  { path: '/portfolio', label: 'Portfolio' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

// Where an admin edits what the current page shows.
const editLink = (pathname) => {
  if (pathname.startsWith('/services/')) return { to: `/admin/services?edit=${pathname.split('/')[2]}`, label: 'Edit this service' };
  return {
    '/services': { to: '/admin/services', label: 'Edit services and prices' },
    '/portfolio': { to: '/admin/portfolio', label: 'Edit portfolio' },
    '/about': { to: '/admin/site', label: 'Edit team and figures' },
    '/contact': { to: '/admin/site', label: 'Edit contact details' },
  }[pathname];
};

const Layout = () => {
  const site = useSite();
  const services = useServices();
  const { user, isAuthenticated, logout } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const main = useRef(null);
  const menuButton = useRef(null);
  const firstRender = useRef(true);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setHidden(y > last && y > 200);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setHidden(false);
    window.scrollTo(0, 0);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    main.current?.focus({ preventScroll: true });
    ScrollTrigger.refresh();
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const dashboard = dashboardPath(user);
  const edit = editLink(pathname);
  const isAuthPage = pathname === '/login' || pathname === '/register';
  const showCta = !isAuthPage && pathname !== '/contact' && !pathname.startsWith('/services/');

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="fixed left-4 top-3 z-[70] -translate-y-20 rounded bg-black px-4 py-2 font-semibold text-white focus:translate-y-0"
      >
        Skip to content
      </a>

      <nav
        aria-label="Main"
        className={`fixed inset-x-0 top-0 z-50 bg-nova-400 transition-transform duration-300 ease-nova focus-within:translate-y-0 ${
          hidden && !menuOpen ? '-translate-y-full' : ''
        }`}
      >
        <div className="shell flex h-16 items-center justify-between">
          <Link to="/" aria-label="Nova, home" className="-ml-2.5">
            <Logo />
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `px-4 py-3 font-medium underline-offset-8 decoration-2 hover:underline ${isActive ? 'underline' : ''}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            {isAuthenticated ? (
              <>
                <button type="button" onClick={logout} className="px-4 py-3 font-medium underline-offset-8 hover:underline">
                  Sign out
                </button>
                <Link to={dashboard} className="btn btn-black !min-h-[44px] !py-2">
                  Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-3 font-medium underline-offset-8 hover:underline">
                  Sign in
                </Link>
                <Link to="/contact" className="btn btn-black !min-h-[44px] !py-2">
                  Start a project
                </Link>
              </>
            )}
          </div>

          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="-mr-3 flex h-12 w-12 items-center justify-center lg:hidden"
          >
            {menuOpen ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
          </button>
        </div>

        {menuOpen && (
          <div id="mobile-menu" className="h-[calc(100dvh-4rem)] overflow-y-auto bg-nova-400 lg:hidden">
            <div className="shell flex min-h-full flex-col justify-between pb-8 pt-6">
              <div>
                {navLinks.map((link) => (
                  <Link key={link.path} to={link.path} className="display block py-3 text-5xl">
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="mt-8 grid gap-3">
                <Link to="/contact" className="btn btn-black">
                  Start a project
                </Link>
                {isAuthenticated ? (
                  <>
                    <Link to={dashboard} className="btn btn-line">
                      Dashboard
                    </Link>
                    <button type="button" onClick={logout} className="min-h-[48px] font-semibold">
                      Sign out
                    </button>
                  </>
                ) : (
                  <Link to="/login" className="btn btn-line">
                    Sign in
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      <div key={pathname} className="curtain" aria-hidden="true" />

      <main id="main" ref={main} tabIndex={-1} className="outline-none">
        <Suspense fallback={<div className="min-h-screen bg-nova-400" />}>
          <Outlet />
          {showCta && <Launch key={`cta-${pathname}`} />}
        </Suspense>
      </main>

      {!isAuthPage && (
        <footer data-flare-area className="overflow-clip bg-black text-white">
          <div className="shell pt-16">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <a href={`mailto:${site.email}`} className="text-link break-words text-xl sm:text-2xl">
                  {site.email}
                </a>
                <p className="mt-3">
                  <a href={site.phoneHref} className="inline-block py-2 text-lg hover:underline">
                    {site.phone}
                  </a>
                </p>
                <p className="text-neutral-300">{site.location}</p>
              </div>
              <div className="lg:col-span-3">
                <h2 className="mb-2 font-semibold">Services</h2>
                <ul>
                  {services.map((service) => (
                    <li key={service.slug}>
                      <Link to={`/services/${service.slug}`} className="inline-block py-1.5 text-neutral-300 hover:text-nova-400">
                        {service.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-3">
                <h2 className="mb-2 font-semibold">Nova</h2>
                <ul>
                  {[...navLinks, isAuthenticated ? { path: dashboard, label: 'Your dashboard' } : { path: '/login', label: 'Client sign in' }].map((link) => (
                    <li key={link.path}>
                      <Link to={link.path} className="inline-block py-1.5 text-neutral-300 hover:text-nova-400">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="mt-14 text-sm text-neutral-300">
              © {new Date().getFullYear()} NOVA Agency. All rights reserved.
            </p>
            <FlareWord rest={2} className="mt-10 pb-6 text-nova-400" />
          </div>
        </footer>
      )}

      {/* The header hides while scrolling, so admins keep their way back in reach. */}
      {user?.role === 'admin' && (edit || hidden) && (
        <div className="fixed bottom-4 left-4 z-40 flex overflow-clip rounded bg-black font-semibold text-white ring-2 ring-nova-400">
          <Link to={dashboard} className="flex min-h-[44px] items-center px-4 hover:bg-nova-400 hover:text-black">
            Dashboard
          </Link>
          {edit && (
            <Link to={edit.to} className="flex min-h-[44px] items-center border-l border-neutral-600 px-4 text-nova-400 hover:bg-nova-400 hover:text-black">
              {edit.label}
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default Layout;
