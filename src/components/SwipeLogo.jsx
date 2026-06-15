import React from 'react';

export default function SwipeLogo({ size = 48, className = "" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      fill="none"
    >
      <defs>
        <linearGradient id="swipe-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff5a66" />
          <stop offset="100%" stopColor="#e23744" />
        </linearGradient>
        <filter id="logo-shadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#e23744" floodOpacity="0.15" />
        </filter>
      </defs>
      
      {/* 
        Thoughtful design:
        Two overlapping cards rotated in opposite directions (matching the gesture).
        They merge to create the negative space of a stylized 'S' curve,
        and a central connection node representing mutual connection.
      */}
      
      {/* Background card (Pass/Left) - Subtle light border */}
      <rect 
        x="22" 
        y="26" 
        width="40" 
        height="56" 
        rx="10" 
        stroke="#e2e8f0" 
        strokeWidth="3.5" 
        transform="rotate(-12 42 54)"
        fill="white"
      />
      
      {/* Foreground card (Connect/Right) - Vibrant Crimson with Shadow */}
      <rect 
        x="42" 
        y="18" 
        width="40" 
        height="56" 
        rx="10" 
        fill="url(#swipe-logo-grad)" 
        stroke="white" 
        strokeWidth="2.5" 
        transform="rotate(8 62 46)"
        filter="url(#logo-shadow)"
      />
      
      {/* Sleek gesture sweep line passing from one card to the other */}
      <path 
        d="M 28,68 C 36,76 56,72 68,58 C 80,44 78,32 70,36" 
        stroke="white" 
        strokeWidth="3.5" 
        strokeLinecap="round"
      />
      
      {/* Minimalist arrow tip showing motion direction */}
      <path 
        d="M 64,30 L 71,36 L 65,42" 
        stroke="white" 
        strokeWidth="3" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />

      {/* Central connection point (the double opt-in dot) */}
      <circle 
        cx="53" 
        cy="47" 
        r="4.5" 
        fill="white" 
      />
    </svg>
  );
}
