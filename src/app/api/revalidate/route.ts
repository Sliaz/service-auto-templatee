import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { SANITY_CACHE_TAG } from "@/sanity/lib/fetch";

export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ message: "Webhook secret not configured." }, { status: 500 });
  }

  try {
    const { isValidSignature, body } = await parseBody<{ _type?: string }>(req, secret);

    if (!isValidSignature) {
      return NextResponse.json({ message: "Invalid signature." }, { status: 401 });
    }

    if (!body?._type) {
      return NextResponse.json({ message: "Missing document type." }, { status: 400 });
    }

    revalidateTag(SANITY_CACHE_TAG, "max");

    return NextResponse.json({ revalidated: true, type: body._type });
  } catch {
    return NextResponse.json({ message: "Revalidation error." }, { status: 500 });
  }
}
