import React from 'react';

export default function LoadingSpinner({ label = 'Loading CampusConnect...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-slate-500">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-au-navy/20 border-t-au-red" />
      <p className="mt-3 text-sm font-medium">{label}</p>
    </div>
  );
}
