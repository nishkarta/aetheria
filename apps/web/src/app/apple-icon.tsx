import { ImageResponse } from 'next/og';

// Image metadata
export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#161816',
          borderRadius: '22%',
          overflow: 'hidden',
        }}
      >
        <svg
          width="130"
          height="130"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle concentric zen waves */}
          <circle
            cx="50"
            cy="50"
            r="40"
            stroke="#FAF6EE"
            strokeOpacity="0.08"
            strokeWidth="1.5"
          />
          <circle
            cx="50"
            cy="50"
            r="28"
            stroke="#FAF6EE"
            strokeOpacity="0.14"
            strokeWidth="1.5"
          />
          <circle
            cx="50"
            cy="50"
            r="17"
            stroke="#FAF6EE"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
          {/* Celestial sparkle star emblem */}
          <path
            d="M 50 18 C 50 35 41 50 24 50 C 41 50 50 65 50 82 C 50 65 59 50 76 50 C 59 50 50 35 50 18 Z"
            fill="#F8F6F0"
          />
          <circle cx="50" cy="50" r="3" fill="#FFFFFF" />
          <circle cx="50" cy="50" r="1.5" fill="#FAF6EE" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
