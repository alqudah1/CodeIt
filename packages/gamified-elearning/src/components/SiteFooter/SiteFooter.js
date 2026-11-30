import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import BrandLogo from '../BrandLogo/BrandLogo';
import { usePublicPlan } from '../../hooks/usePublicPlan';
import { relatedGuides } from '../../data/relatedGuides';
import './SiteFooter.css';

// ── Why this list is gone ────────────────────────────────────────────────────
//
// Four lessons were hardcoded here when the curriculum was shorter: 1, 2, 4
// and 6. They stayed while it grew to thirty-one, so the footer of every page
// on the site quietly asserted that four of thirty-one lessons were the ones
// worth linking, and lessons 7 to 31 had no link anywhere outside the lesson
// section itself.
//
// The honest replacement is not a longer list. A footer carrying all
// thirty-one is a sitemap dump on every page, which dilutes the thing it is
// meant to strengthen. The guides now carry two or three targeted lesson
// links each, chosen for the subject of the guide, which is a better signal
// than the same four links repeated site-wide.
//
// So the footer says "All beginner lessons" and means it.

export default function SiteFooter({ className = '' } = {}) {
  const plan = usePublicPlan();
  // The guides this page should point at: the same ones its crawlable copy
  // has carried since August (src/data/relatedGuides.js). A search engine
  // counts the links on a page once the app has loaded, and the app showed
  // none of these, so most guides had one link inside the site or none
  // (asked for by the content side, 1 December 2026). Nothing is shown on a
  // page that has no guides of its own.
  const location = useLocation();
  const guides = relatedGuides(location?.pathname || '') || [];
  return (
    <footer className={`site-footer${className ? ` ${className}` : ''}`}>
      <div className="site-footer__inner">

        <div className="site-footer__brand">
          <Link className="site-footer__home" to="/" aria-label="CodeIt home">
            <BrandLogo className="site-footer__logo" />
          </Link>
          <p>Build something. Learn the code. Make it yours.</p>
          <Link className="site-footer__build" to="/builder">
            Build a free project <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="site-footer__col">
          <strong>Build &amp; learn</strong>
          <ul>
            <li><Link to="/builder">Studio</Link></li>
            <li><Link to="/ai-website-builder-for-kids">AI website builder for kids</Link></li>
            <li><Link to="/playground">Python playground</Link></li>
            <li><Link to="/lessons">All beginner lessons</Link></li>
            <li><Link to="/learn-python-for-kids">Learn Python for kids</Link></li>
            <li><Link to="/python-games-for-kids">Python games for kids</Link></li>
          </ul>
          {guides.length > 0 && (
            <>
              <strong>Guides for this page</strong>
              <ul className="site-footer__guides">
                {guides.map((guide) => (
                  <li key={guide.href}><Link to={guide.href}>{guide.label}</Link></li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="site-footer__col">
          <strong>For families</strong>
          <ul>
            <li><Link to="/coding-for-kids">How CodeIt works</Link></li>
            <li><Link to="/pricing">Pricing</Link></li>
            <li><Link to="/pricing">{plan.billingEnabled ? 'CodeIt Plus' : 'Join the family pilot'}</Link></li>
          </ul>
          <strong>Explore</strong>
          <ul>
            <li><Link to="/first-game-challenge">Build your first game challenge</Link></li>
            <li><Link to="/explore">Play and remix projects</Link></li>
            <li><Link to="/games">Coding games</Link></li>
            <li><Link to="/journey">Learning journey</Link></li>
            <li><Link to="/blog">Guides and project ideas</Link></li>
            <li><Link to="/guide">Coding guides for parents</Link></li>
            <li><Link to="/about">About CodeIt</Link></li>
            <li><Link to="/faq">Frequently asked questions</Link></li>
          </ul>
        </div>

      </div>
      <div className="site-footer__bottom">
        <span>&copy; {new Date().getFullYear()} CodeIt</span>
        <Link to="/privacy">Privacy &amp; safety</Link>
        <Link to="/terms">Terms</Link>
        <Link to="/schools">For schools</Link>
        <a href="/sitemap.xml">Sitemap</a>
      </div>
    </footer>
  );
}
