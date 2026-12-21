'use client';

import dynamic from 'next/dynamic';

const ChristmasExperience = dynamic(() => import('../src/App.jsx'), {
  ssr: false,
  loading: () => (
    <main className="grid min-h-screen place-items-center bg-night text-champagne">
      <p className="animate-pulse font-serif text-lg">Making a little magic</p>
    </main>
  ),
});

export default function HomePage() {
  return <ChristmasExperience />;
}
