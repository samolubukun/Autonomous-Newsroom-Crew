import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

const THEMES = {
	dark: {
		bg: "#09090b",
		bgImage:
			"radial-gradient(circle at 85% 15%, rgba(56, 189, 248, 0.16), transparent 45%), radial-gradient(circle at 15% 85%, rgba(99, 102, 241, 0.16), transparent 45%)",
		text: "#ffffff",
		muted: "#a1a1aa",
		subtle: "#71717a",
		border: "#27272a",
		badgeBg: "rgba(56, 189, 248, 0.15)",
		badgeBorder: "rgba(56, 189, 248, 0.35)",
		accent: "#38bdf8",
	},
	light: {
		bg: "#fafafa",
		bgImage:
			"radial-gradient(circle at 90% 10%, rgba(14, 165, 233, 0.08), transparent 40%), radial-gradient(circle at 10% 90%, rgba(99, 102, 241, 0.08), transparent 40%)",
		text: "#09090b",
		muted: "#52525b",
		subtle: "#71717a",
		border: "#e4e4e7",
		badgeBg: "rgba(14, 165, 233, 0.1)",
		badgeBorder: "rgba(14, 165, 233, 0.3)",
		accent: "#0284c7",
	},
	gradient: {
		bg: "#0f172a",
		bgImage: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #0c4a6e 100%)",
		text: "#f8fafc",
		muted: "#cbd5e1",
		subtle: "#94a3b8",
		border: "rgba(255, 255, 255, 0.15)",
		badgeBg: "rgba(255, 255, 255, 0.12)",
		badgeBorder: "rgba(255, 255, 255, 0.25)",
		accent: "#38bdf8",
	},
	amber: {
		bg: "#18181b",
		bgImage:
			"radial-gradient(circle at 80% 20%, rgba(245, 158, 11, 0.18), transparent 45%), radial-gradient(circle at 20% 80%, rgba(234, 88, 12, 0.14), transparent 45%)",
		text: "#fefce8",
		muted: "#d4d4d8",
		subtle: "#a1a1aa",
		border: "#3f3f46",
		badgeBg: "rgba(245, 158, 11, 0.15)",
		badgeBorder: "rgba(245, 158, 11, 0.35)",
		accent: "#fbbf24",
	},
	emerald: {
		bg: "#022c22",
		bgImage:
			"linear-gradient(145deg, #022c22 0%, #064e3b 60%, #0f172a 100%)",
		text: "#ecfdf5",
		muted: "#a7f3d0",
		subtle: "#6ee7b7",
		border: "rgba(110, 231, 183, 0.2)",
		badgeBg: "rgba(16, 185, 129, 0.18)",
		badgeBorder: "rgba(16, 185, 129, 0.4)",
		accent: "#34d399",
	},
} as const;

export async function GET(req: NextRequest) {
	const { searchParams } = new URL(req.url);
	const title = searchParams.get("title") || "Autonomous Newsroom Briefing";
	const summary =
		searchParams.get("summary") ||
		"Daily curated AI research breakthroughs, agent architectures, and industry news.";
	const tier = (searchParams.get("tier") || "brief").toUpperCase();
	const templateParam = searchParams.get("template") || "dark";
	const size = searchParams.get("size") || "landscape"; // landscape | square | portrait

	const theme = THEMES[templateParam as keyof typeof THEMES] || THEMES.dark;
	const isSquare = size === "square";
	const isPortrait = size === "portrait";
	const width = isSquare || isPortrait ? 1080 : 1200;
	const height = isPortrait ? 1920 : isSquare ? 1080 : 630;

	const date =
		searchParams.get("date") ||
		new Date().toLocaleDateString("en-US", {
			month: "short",
			day: "numeric",
			year: "numeric",
		});

	// Split summary into bullet points for "takeaways" layout (never blank)
	const rawBullets = summary
		.split(/(?<=[.!?])\s+|;\s+|\n+/)
		.map((s) => s.trim())
		.filter(Boolean);
	const bullets = (rawBullets.length > 0 ? rawBullets : [summary]).slice(0, 3);

	return new ImageResponse(
		(
			<div
				style={{
					height: "100%",
					width: "100%",
					display: "flex",
					flexDirection: "column",
					justifyContent: "space-between",
					backgroundColor: theme.bg,
					backgroundImage: theme.bgImage,
					padding: isSquare ? "72px" : "64px",
					color: theme.text,
					fontFamily: "sans-serif",
				}}
			>
				{/* Top Bar */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
					}}
				>
					<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
						<div
							style={{
								padding: "6px 14px",
								borderRadius: "9999px",
								backgroundColor: theme.badgeBg,
								border: `1px solid ${theme.badgeBorder}`,
								color: theme.accent,
								fontSize: "18px",
								fontWeight: 700,
								letterSpacing: "0.08em",
							}}
						>
							{tier}
						</div>
						<div style={{ color: theme.muted, fontSize: "20px" }}>{date}</div>
					</div>
					<div
						style={{
							color: theme.subtle,
							fontSize: "20px",
							fontWeight: 600,
							letterSpacing: "0.04em",
						}}
					>
						AI NEWSROOM
					</div>
				</div>

				{/* Main Content */}
				<div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
					<div
						style={{
							fontSize: title.length > 70 ? "44px" : "54px",
							fontWeight: 800,
							lineHeight: 1.15,
							letterSpacing: "-0.02em",
							color: theme.text,
						}}
					>
						{title.slice(0, 130)}
					</div>
					<div
						style={{
							fontSize: summary.length > 240 ? "21px" : "24px",
							lineHeight: 1.45,
							color: theme.muted,
							maxWidth: "980px",
						}}
					>
						{summary}
					</div>
				</div>

				{/* Footer */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						borderTop: `1px solid ${theme.border}`,
						paddingTop: "24px",
					}}
				>
					<div style={{ color: theme.subtle, fontSize: "18px" }}>
						Daily Briefing & Podcast
					</div>
					<div
						style={{
							color: theme.accent,
							fontSize: "18px",
							fontWeight: 700,
							letterSpacing: "0.04em",
						}}
					>
						AI NEWSROOM
					</div>
				</div>
			</div>
		),
		{ width, height }
	);
}
