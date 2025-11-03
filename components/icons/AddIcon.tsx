import React from 'react';

export const AddIcon: React.FC<{size?: number}> = ({size = 24}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={`h-${size/4} w-${size/4}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{height: `${size}px`, width: `${size}px`}}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
  </svg>
);
