import { NextRequest, NextResponse } from "next/server";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

const S3_ENDPOINT_RAW = process.env.S3_ENDPOINT || process.env.DO_SPACES_ENDPOINT || "";
const S3_ENDPOINT = S3_ENDPOINT_RAW
	? (S3_ENDPOINT_RAW.startsWith("http://") || S3_ENDPOINT_RAW.startsWith("https://")
		? S3_ENDPOINT_RAW
		: `https://${S3_ENDPOINT_RAW}`)
	: undefined;

const s3Client = new S3Client({
	region: process.env.S3_REGION || "auto",
	...(S3_ENDPOINT ? { endpoint: S3_ENDPOINT } : {}),
	credentials: {
		accessKeyId: process.env.S3_ACCESS_KEY_ID || process.env.DO_SPACES_KEY || "",
		secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || process.env.DO_SPACES_SECRET || "",
	},
	forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
});

const S3_BUCKET = process.env.S3_BUCKET || process.env.DO_SPACES_BUCKET || "";

export async function GET(
	_req: NextRequest,
	context: { params: Promise<{ key: string[] }> }
) {
	const { key } = await context.params;
	const objectKey = key.join("/");

	try {
		const res = await s3Client.send(
			new GetObjectCommand({
				Bucket: S3_BUCKET,
				Key: objectKey,
			})
		);

		if (!res.Body) {
			return NextResponse.json({ error: "Audio not found" }, { status: 404 });
		}

		const bytes = await res.Body.transformToByteArray();
		return new NextResponse(Buffer.from(bytes), {
			status: 200,
			headers: {
				"Content-Type": res.ContentType || "audio/mpeg",
				"Content-Length": String(bytes.byteLength),
				"Cache-Control": "public, max-age=86400",
			},
		});
	} catch (error) {
		console.error("Audio proxy error:", error);
		return NextResponse.json({ error: "Failed to load audio" }, { status: 500 });
	}
}
