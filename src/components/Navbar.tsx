"use client";

import * as React from "react";
import Image from "next/image";

export function Navbar() {
	return (
		<header className="w-full border-b border-zinc-200 dark:border-white/10 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
			<nav className="flex items-center justify-between w-full max-w-7xl mx-auto px-4 sm:px-6 h-16">
				{/* Logo Section */}
				<div className="flex items-center gap-3 group">
					<div className="relative w-9 h-9 flex-shrink-0 overflow-hidden rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-zinc-900">
						<Image src="/logo.png" alt="AI Newsroom Logo" fill sizes="36px" className="object-cover" />
					</div>
					<div className="flex flex-col">
						<span className="font-bold text-lg tracking-tight leading-none text-zinc-900 dark:text-white">AI Newsroom</span>
						<span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Daily Edition</span>
					</div>
				</div>

			</nav>
		</header>
	);
}
