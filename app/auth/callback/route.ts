import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch {}
          },
        },
      }
    );

    const { data: { user }, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && user) {
      // Check if profile exists
      const { data: existingProfile } = await supabase
        .from("user_profiles")
        .select("id")
        .eq("id", user.id)
        .single();

      // Create profile if it doesn't exist (for Google OAuth)
      if (!existingProfile) {
        const firstName = user.user_metadata?.first_name || user.user_metadata?.full_name?.split(" ")[0] || "User";
        const lastName = user.user_metadata?.last_name || user.user_metadata?.full_name?.split(" ").slice(1).join(" ") || "";

        await supabase.from("user_profiles").insert({
          id: user.id,
          email: user.email!,
          first_name: firstName,
          last_name: lastName,
          role: "customer",
        });
      }
    }
  }

  return NextResponse.redirect(new URL("/", request.url));
}
