import { ImageResponse } from 'next/og';

// Image metadata
export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

export default function Icon() {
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
          width="24"
          height="24"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Concentric zen waves */}
          <circle
            cx="16"
            cy="16"
            r="12"
            stroke="#FAF6EE"
            strokeOpacity="0.12"
            strokeWidth="0.8"
          />
          <circle
            cx="16"
            cy="16"
            r="8"
            stroke="#FAF6EE"
            strokeOpacity="0.22"
            strokeWidth="0.8"
          />
          {/* Celestial sparkle star emblem */}
          <path
            d="M 16 5.5 C 16 11 13 16 7.5 16 C 13 16 16 21 16 26.5 C 16 21 19 16 24.5 16 C 19 16 16 11 16 5.5 Z"
            fill="#F8F6F0"
          />
          {/* Golden-ivory core */}
          <circle cx="16" cy="16" r="1.2" fill="#FFFFFF" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
