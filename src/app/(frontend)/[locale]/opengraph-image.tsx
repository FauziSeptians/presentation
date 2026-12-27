import { ImageResponse } from 'next/og';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px',
          backgroundColor: '#0a0a0a',
          color: '#fafafa',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 22, color: '#3b82f6', letterSpacing: 4 }}>
          PORTFOLIO
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.05 }}>
            Muhammad Fauzi
          </div>
          <div style={{ fontSize: 32, color: '#a1a1aa' }}>
            Software Developer — Server-First Web &amp; Architecture
          </div>
        </div>
        <div style={{ fontSize: 20, color: '#71717a' }}>fauziseptians.com</div>
      </div>
    ),
    { ...size }
  );
}
