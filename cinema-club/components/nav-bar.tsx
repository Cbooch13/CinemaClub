'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation';
import { UserCircleIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';

const NAV_ITEMS = [
    { href: '/about', label: 'About' },
    { href: '/ratings', label: 'Ratings' },
    { href: '/spinner', label: 'Spinner' },
    { href: '/account', label: <UserCircleIcon className="h-7 w-7" />}
];

const NAV_ITEM_CLASSES = "rounded-[3px] px-3 py-2 text-sm font-bold uppercase tracking-[.1em] text-muted transition-colors hover:text-bone aria-[current=page]:bg-surface-raised aria-[current=page]:text-bone"; 

export function NavBar() {
    const pathname = usePathname();

    return (
        <nav className="sticky top-0 z-20 w-full border-b border-accent bg-ground-deep/85 backdrop-blur-md backdrop-saturate-[1.8] transition-colors duration-200">
            <div className="mx-auto flex items-center justify-between px-6 py-2">
                {/* Home button / icon */}
                <Link href="/" className="shrink-0">
                    <Image src="/favicon.ico" alt="Home" width={48} height={48} className="h-12 w-12" />
                </Link>

                {/* Rest of the nav buttons */}
                <div className="flex items-center gap-4">
                    { //Handles rest of navLinks on the right side
                    NAV_ITEMS.map((item) => {
                        //Handles highlighting the active page
                        const isActive = pathname == item.href;
                        let ariaCurrent: 'page' | undefined;
                        if (isActive) {
                            ariaCurrent = 'page';
                        }
                        return (
                            <Link 
                            className={NAV_ITEM_CLASSES}
                                key={item.href}
                                href={item.href}
                                aria-current={ariaCurrent}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
}
