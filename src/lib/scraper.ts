import FirecrawlApp from "@mendable/firecrawl-js";

/**
 * Scraper Factory
 *  1. fastcrw/crw (Primary, Firecrawl-compatible API)
 *  2. Firecrawl (Fallback)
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
		console.log(`[Scraper] Using Firecrawl fallback for: ${url}`);
		const firecrawl = new FirecrawlApp({ apiKey: firecrawlKey });

		if (options.schema) {
			const result = await firecrawl.extract([url], {
				prompt: options.prompt,
				schema: options.schema,
			});
			return result as any;
		}

		const result = await firecrawl.scrapeUrl(url, {
			formats: options.formats || ["markdown"],
		});
		return result as any;
	} catch (error) {
		console.error(`[Scraper] Firecrawl fallback failed: ${error instanceof Error ? error.message : String(error)}`);
		return {
			success: false,
			error: error instanceof Error ? error.message : "Firecrawl failed",
		};
	}
}
