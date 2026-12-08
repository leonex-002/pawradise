import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const PROTECTED_VISITOR_PATHS = ["/dashboard"];
const GUEST_ONLY_PATHS = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request,
  });

  const pathname = request.nextUrl.pathname;
  const isAdminRoute =
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname.startsWith("/api/admin");

  if (isAdminRoute) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    if (pathname === "/admin" || (pathname.startsWith("/admin/") && pathname !== "/admin/login")) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      const redirectRes = NextResponse.redirect(loginUrl);
      redirectRes.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      return redirectRes;
    }
    return response;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({
          request,
        });
        if (isAdminRoute) {
          response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
        }
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Admin marşrutlarının qorunması (yalnız 'admin' rolu)
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const isAdminLogin = pathname === "/admin/login";

    if (!user) {
      if (!isAdminLogin) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = "/admin/login";
        loginUrl.search = "";
        const redirectRes = NextResponse.redirect(loginUrl);
        redirectRes.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
        return redirectRes;
      }
      return response;
    }

    const { data: adminRole } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!adminRole) {
      if (!isAdminLogin) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = "/admin/login";
        loginUrl.search = "?error=forbidden";
        const redirectRes = NextResponse.redirect(loginUrl);
        redirectRes.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
        return redirectRes;
      }
      return response;
    }

    if (isAdminLogin) {
      const adminHome = request.nextUrl.clone();
      adminHome.pathname = "/admin";
      adminHome.search = "";
      const redirectRes = NextResponse.redirect(adminHome);
      redirectRes.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      return redirectRes;
    }

    return response;
  }

  // Ziyarətçi panelinin qorunması
  if (
    !user &&
    PROTECTED_VISITOR_PATHS.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )
  ) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (
    user &&
    GUEST_ONLY_PATHS.some((prefix) => pathname === prefix)
  ) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/dashboard";
    dashboardUrl.search = "";
    return NextResponse.redirect(dashboardUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp|geojson)$).*)",
  ],
};
