import { NextResponse, type NextRequest } from "next/server";
import { handleTOTPMiddleware } from "@purposeinplay/payload-totp/middleware";

export async function proxy(request: NextRequest) {
  const totpResponse = await handleTOTPMiddleware(request, {
    adminRoute: "/cms",
    authCollectionSlug: "users",
  });
  if (totpResponse) return totpResponse;

  const headers = new Headers(request.headers);
  headers.set("x-pathname", request.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/cms/:path*", "/api/cms/:path*"],
};
