import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import '../../styles/mobile-chrome.css';
import { initChrome } from '../../lib/chrome';
import SiteFooter from './SiteFooter';
import SiteHeader from './SiteHeader';
import ScrollToTop from './ScrollToTop';

export default function SiteLayout() {
  useEffect(() => initChrome(), []);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <ScrollToTop />
      <SiteHeader />
      <Outlet />
      <SiteFooter />
    </>
  );
}
