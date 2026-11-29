'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { logger } from '@/lib/logger';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error('Global error boundary caught:', error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#FAF7F2',
          color: '#1A1A1A',
          fontFamily: '"Inter", "Segoe UI", sans-serif',
          padding: '1rem',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: '28rem' }}>
          <span
            style={{
              display: 'block',
              fontFamily: '"Georgia", serif',
              fontSize: '3.5rem',
              fontWeight: 700,
              color: '#B08D57',
              marginBottom: '1rem',
            }}
          >
            ✦
          </span>
          <h1
            style={{
              fontFamily: '"Georgia", serif',
              fontSize: '1.75rem',
              fontWeight: 700,
              margin: '0 0 1rem',
            }}
          >
            Something Went Wrong
          </h1>
          <div
            style={{
              width: '3rem',
              height: '2px',
              backgroundColor: '#B08D57',
              margin: '0 auto 1.25rem',
            }}
          />
          <p
            style={{
              fontSize: '0.875rem',
              lineHeight: 1.6,
              color: '#6B6459',
              margin: '0 0 1.75rem',
            }}
          >
            An unexpected application error occurred. Please try again or return to the homepage.
          </p>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.75rem',
              justifyContent: 'center',
            }}
          >
            <button
              type="button"
              onClick={() => reset()}
              style={{
                padding: '0.75rem 1.5rem',
                borderRadius: '9999px',
                border: 'none',
                backgroundColor: '#B08D57',
                color: '#FFFFFF',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              Try Again
            </button>
            <Link
              href="/"
              style={{
                padding: '0.75rem 1.5rem',
                borderRadius: '9999px',
                border: '1px solid #E3DACB',
                backgroundColor: 'transparent',
                color: '#1A1A1A',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                textDecoration: 'none',
              }}
            >
              Return Home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
