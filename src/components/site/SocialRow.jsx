import React from 'react';
import { AtSign, Youtube, Music2 } from 'lucide-react';

const PROFILES = [
  { label: 'Threads', href: 'https://www.threads.com/@medrevolve', Icon: AtSign },
  { label: 'TikTok', href: 'https://www.tiktok.com/@medrevolve', Icon: Music2 },
  { label: 'YouTube', href: 'https://www.youtube.com/@medrevolve', Icon: Youtube },
];

export default function SocialRow({ tone = 'light' }) {
  const base = tone === 'dark' ? 'border-white/20 text-white/70 hover:text-white' : 'border-site-line text-site-greige hover:text-site-moss';

  return (
    <div className="flex items-center gap-2">
      {PROFILES.map(({ label, href, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className={`grid h-9 w-9 place-items-center rounded-full border transition-colors duration-200 ${base}`}
        >
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}