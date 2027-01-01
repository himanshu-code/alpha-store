import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ loggedOut: true }, { status: 200 });
  response.cookies.delete("samaan_access_token");
  response.cookies.delete("samaan_refresh_token");
  return response;
}
