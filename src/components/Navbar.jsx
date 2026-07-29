import React from 'react';
import Button from './Button';

/**
 * Fixed glass navbar. Logo left, links + CTA right.
 */
export default function Navbar() {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav
      className="fixed top-0 z-50 w-full h-16 flex items-center"
      style={{
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(16px) saturate(120%)',
        WebkitBackdropFilter: 'blur(16px) saturate(120%)',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      <div className="max-w-[1200px] mx-auto w-full px-6 md:px-12 flex items-center justify-between">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2 text-lg font-semibold text-text-primary no-underline">
          <span style={{ color: 'var(--accent-primary)' }}>◇</span>
          <span>Evermine</span>
        </a>

        {/* Links + CTA */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => scrollTo('features')}
            className="text-sm text-text-secondary hover:text-text-primary transition-colors duration-150 bg-transparent border-none cursor-pointer"
          >
            Features
          </button>
          <button
            onClick={() => scrollTo('how-it-works')}
            className="text-sm text-text-secondary hover:text-text-primary transition-colors duration-150 bg-transparent border-none cursor-pointer"
          >
            How It Works
          </button>
          <a href="/app">
            <Button variant="primary" size="sm">
              Try Demo
            </Button>
          </a>
        </div>
      </div>
    </nav>
  );
}
