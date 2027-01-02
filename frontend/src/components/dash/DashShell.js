import React, { Suspense, createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import axios from 'axios';
import { ArrowUpRight, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Logo from '../Logo';
import { Loading } from './ui';

const menus = {
  admin: [
    { links: [{ to: '/admin/dashboard', label: 'Overview' }] },
    {
      title: 'On the site',
      links: [
        { to: '/admin/portfolio', label: 'Portfolio' },
        { to: '/admin/services', label: 'Services and prices' },
        { to: '/admin/site', label: 'Site details' },
      ],
    },
    {
      title: 'Clients',
      links: [
        { to: '/admin/projects', label: 'Client projects' },
        { to: '/admin/requests', label: 'Requests', count: 'requests' },
        { to: '/admin/messages', label: 'Messages', count: 'messages' },
        { to: '/admin/users', label: 'People' },
      ],
    },
  ],
  team_member: [
    {
      links: [
        { to: '/team/dashboard', label: 'Overview' },
        { to: '/team/projects', label: 'My projects' },
        { to: '/team/messages', label: 'Messages' },
      ],
    },
  ],
  client: [
    {
      links: [
        { to: '/client/dashboard', label: 'Overview' },
        { to: '/client/projects', label: 'My projects' },
        { to: '/client/services', label: 'Services' },
        { to: '/client/messages', label: 'Messages' },
      ],
    },
  ],
};

const Counts = createContext(() => {});
// Call after something new has been dealt with, so the menu numbers follow.
export const useRefreshCounts = () => useContext(Counts);

const DashShell = ({ role }) => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [counts, setCounts] = useState({});
  const main = useRef(null);
  const menuButton = useRef(null);
  const firstRender = useRef(true);

  const refreshCounts = useCallback(() => {
    if (role !== 'admin') return;
    axios.get('/admin/counts').then(({ data }) => setCounts(data)).catch(() => {});
  }, [role]);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
    refreshCounts();
    if (firstRender.current) firstRender.current = false;
    else main.current?.focus({ preventScroll: true });
  }, [pathname, refreshCounts]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <Counts.Provider value={refreshCounts}>
      <div className="dash min-h-screen lg:pl-60">
        <a href="#main" className="fixed left-4 top-3 z-[70] -translate-y-20 rounded bg-black px-4 py-2 font-semibold text-white focus:translate-y-0">
          Skip to content
        </a>

        <div className="sticky top-0 z-40 bg-nova-400 lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-60 lg:flex-col lg:overflow-y-auto">
          <div className="flex h-14 items-center justify-between px-3 lg:h-auto lg:px-4 lg:pb-3 lg:pt-3">
            <Link to="/" aria-label="Nova, go to the website" className="-ml-1 lg:-ml-2">
              <Logo />
            </Link>
            <div className="flex items-center gap-1 lg:hidden">
              <Link to="/" className="inline-flex min-h-[44px] items-center gap-1 px-3 font-semibold">
                View site <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                ref={menuButton}
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-controls="dash-menu"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                className="flex h-11 w-11 items-center justify-center"
              >
                {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          <div
            id="dash-menu"
            className={`${menuOpen ? 'flex' : 'hidden'} max-h-[calc(100dvh-3.5rem)] flex-col overflow-y-auto px-3 pb-3 lg:flex lg:max-h-none lg:grow lg:overflow-visible`}
          >
            <Link to="/" className="mb-3 hidden min-h-[40px] items-center justify-between rounded bg-black px-3 font-semibold text-white hover:bg-white hover:text-black lg:flex">
              View site <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <nav aria-label="Dashboard" className="grow">
              {menus[role].map((group, i) => (
                <div key={group.title || i} className={i ? 'mt-3' : ''}>
                  {group.title && <h2 className="px-3 pb-1 text-sm font-medium">{group.title}</h2>}
                  <ul>
                    {group.links.map((link) => (
                      <li key={link.to}>
                        <NavLink
                          to={link.to}
                          className={({ isActive }) =>
                            `flex min-h-[44px] items-center justify-between rounded px-3 font-semibold lg:min-h-[36px] ${
                              isActive ? 'bg-black text-nova-400' : 'hover:bg-nova-300'
                            }`
                          }
                        >
                          {link.label}
                          {counts[link.count] > 0 && (
                            <span className="min-w-[1.5rem] rounded-sm bg-white px-1.5 text-center text-sm tabular-nums text-black">
                              {counts[link.count]}
                              <span className="sr-only"> waiting</span>
                            </span>
                          )}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <div className="mt-3 flex items-center justify-between gap-2 border-t-2 border-black pl-3 pt-2">
              <span className="min-w-0 truncate text-sm font-semibold">{user?.full_name}</span>
              <button type="button" onClick={logout} className="inline-flex min-h-[40px] items-center gap-2 rounded px-3 text-sm font-semibold hover:bg-nova-300">
                <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
              </button>
            </div>
          </div>
        </div>

        <main id="main" ref={main} tabIndex={-1} className="mx-auto max-w-[1240px] px-4 pb-16 pt-6 outline-none sm:px-8 lg:pt-7">
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </Counts.Provider>
  );
};

export default DashShell;
