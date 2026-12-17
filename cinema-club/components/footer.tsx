import { CodeBracketIcon } from '@heroicons/react/24/outline';
import type { ReactNode } from 'react';
import Image from 'next/image';

// Heroicons has no brand logos, so GitHub and LinkedIn marks are inlined.
function GitHubIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className}>
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
        </svg>
    );
}

function LinkedInIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.937 1.637-1.92 3.37-1.92 3.601 0 4.267 2.37 4.267 4.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
    );
}

const ICON_LINKS: { href: string; label: string; icon: ReactNode }[] = [
    { href: 'https://github.com/Cbooch13/CinemaClub', label: 'Source code', icon: <CodeBracketIcon className="h-5 w-5" /> },
    { href: 'https://www.linkedin.com/in/caleb-bucci', label: 'LinkedIn', icon: <LinkedInIcon className="h-[18px] w-[18px]" /> },
    { href: 'https://www.github.com/Cbooch13', label: 'GitHub', icon: <GitHubIcon className="h-5 w-5" /> },
];

const EXTERNAL = { target: '_blank', rel: 'noopener noreferrer' } as const;

// py-3 keeps the inline link at a 44px tap target on touch screens.
const TEXT_LINK_CLASSES = 'inline-block py-3 underline decoration-border underline-offset-4 transition-colors hover:text-bone hover:decoration-accent lg:py-0';

export function Footer() {
    return (
        <footer className="mt-auto w-full border-t border-hairline">
            {/* Phones/tablets: two rows (credits + icons, then TMDB). Desktop (lg): one bar. */}
            <div className="mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 lg:flex-nowrap lg:gap-6 lg:px-[120px] lg:py-3.5">
                <p className="text-[13px] font-medium text-bone-dim">
                    © {new Date().getFullYear()}{' '}
                    <a href="https://calebbucci.com" {...EXTERNAL} className={TEXT_LINK_CLASSES}>
                        Caleb Bucci
                    </a>
                </p>

                <ul className="-mr-2.5 flex items-center lg:order-last lg:mr-0">
                    {ICON_LINKS.map((link) => (
                        <li key={link.label}>
                            <a
                                href={link.href}
                                aria-label={link.label}
                                title={link.label}
                                {...EXTERNAL}
                                className="flex h-11 w-11 items-center justify-center rounded-[3px] text-subtle transition-colors hover:bg-surface-raised hover:text-bone"
                            >
                                {link.icon}
                            </a>
                        </li>
                    ))}
                </ul>

                {/* TMDB attribution, required by TMDB's API terms:
                    https://www.themoviedb.org/about/logos-attribution
                    Logo must be an unmodified approved asset and less prominent than our own mark. */}
                <div className="flex w-full items-center gap-3 border-t border-hairline-soft pt-3 lg:w-auto lg:border-0 lg:pt-0">
                    <a href="https://www.themoviedb.org" {...EXTERNAL} className="shrink-0">
                        <Image src="/tmdb-logo.svg" alt="TMDB (The Movie Database)" width={273} height={36} className="h-2.5 w-auto" />
                    </a>
                    <p className="text-xs font-medium leading-snug text-subtle">
                        This product uses the TMDB API but is not endorsed or certified by TMDB.
                    </p>
                </div>
            </div>
        </footer>
    );
}
