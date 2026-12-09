/**
 * Scraper Factory
 *  1. fastcrw/crw (Primary, /v1/scrape & /v1/extract)
 *  2. Firecrawl v2 (Fallback, https://api.firecrawl.dev/v2)
 */
export async function scrapeUrl(url: string, options: {
	formats?: ("markdown" | "html")[];
	prompt?: string;
	schema?: any;
} = {}): Promise<{
	success: boolean;
	markdown?: string;
	metadata?: any;
	error?: string;
	data?: any;
}> {
	const crwUrl = (process.env.CRW_API_URL || "").replace(/\/+$/, "");
	const crwKey = process.env.CRW_API_KEY;

	// 1. Primary: fastcrw/crw
	if (crwUrl) {
		try {
			console.log(`[Scraper] Using crw (${crwUrl}) for: ${url}`);
			const endpoint = options.schema ? `${crwUrl}/v1/extract` : `${crwUrl}/v1/scrape`;
			const body = options.schema
				? { urls: [url], prompt: options.prompt, schema: options.schema }
				: { url, formats: options.formats || ["markdown"] };

			const headers: Record<string, string> = {
				"Content-Type": "application/json",
			};
			if (crwKey) {
				headers["Authorization"] = `Bearer ${crwKey}`;
			}

			const res = await fetch(endpoint, {
				method: "POST",
				headers,
				body: JSON.stringify(body),
			});

			if (res.ok) {
				const json = await res.json();
				if (json && json.success !== false) {
					// Normalize /v1/scrape response shape if nested under data
					if (json.data && !json.markdown && json.data.markdown) {
						return { ...json, markdown: json.data.markdown, metadata: json.data.metadata };
					}
					return json;
				}
			}
			console.warn(`[Scraper] crw returned status ${res.status}, falling back to Firecrawl...`);
		} catch (error) {
			console.warn(`[Scraper] crw failed (${error instanceof Error ? error.message : String(error)}), falling back to Firecrawl...`);
		}
	}

	// 2. Fallback: Firecrawl
	const firecrawlKey = process.env.FIRECRAWL_API_KEY;
	if (!firecrawlKey) {
		return {
			success: false,
			error: crwUrl
				? "crw failed and FIRECRAWL_API_KEY is not set for fallback."
				: "Neither CRW_API_URL nor FIRECRAWL_API_KEY is set. Scraper disabled.",
		};
	}

	try {
		console.log(`[Scraper] Using Firecrawl v2 fallback for: ${url}`);
		const endpoint = options.schema
			? "https://api.firecrawl.dev/v2/extract"
			: "https://api.firecrawl.dev/v2/scrape";
		const body = options.schema
			? { urls: [url], prompt: options.prompt, schema: options.schema }
			: { url, formats: options.formats || ["markdown"] };

		const res = await fetch(endpoint, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${firecrawlKey}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify(body),
		});

		const json = await res.json();
		if (!res.ok || json?.success === false) {
			return {
				success: false,
				error: json?.error || `Firecrawl v2 returned status ${res.status}`,
			};
		}
		if (json.data && !json.markdown && json.data.markdown) {
			return { ...json, markdown: json.data.markdown, metadata: json.data.metadata };
		}
		return json;
	} catch (error) {
		console.error(`[Scraper] Firecrawl fallback failed: ${error instanceof Error ? error.message : String(error)}`);
		return {
			success: false,
			error: error instanceof Error ? error.message : "Firecrawl failed",
		};
	}
}
