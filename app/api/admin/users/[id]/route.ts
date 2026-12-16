
import { NextResponse } from "next/server";
import { getAdminUser } from "../../../../../lib/admin-auth";
import { supabaseAdmin } from "../../../../../lib/supabase-admin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  request: Request,
  { params }: RouteContext
) {
  try {
    // Verify owner access before accessing user information.
    const adminUser = await getAdminUser();

    if (!adminUser) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "User ID is required." },
        { status: 400 }
      );
    }

    // Retrieve the selected account.
    const {
      data: { user },
      error: userError,
    } = await supabaseAdmin.auth.admin.getUserById(id);

    if (userError || !user) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    // Retrieve this user's interview history and AI feedback.
    const { data: interviews, error: interviewError } =
      await supabaseAdmin
        .from("interview_results")
        .select(
          "id, scenario_id, scenario_title, overall_score, feedback, created_at"
        )
        .eq("user_id", id)
        .order("created_at", { ascending: false });

    if (interviewError) {
      throw interviewError;
    }

    const email = user.email ?? "";

    const metadataName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : typeof user.user_metadata?.name === "string"
          ? user.user_metadata.name
          : "";

    const scores = (interviews ?? [])
      .map((interview) => interview.overall_score)
      .filter(
        (score): score is number => typeof score === "number"
      );

    const averageScore =
      scores.length > 0
        ? Math.round(
            scores.reduce((sum, score) => sum + score, 0) /
              scores.length
          )
        : 0;

    return NextResponse.json({
      user: {
        id: user.id,
        email,
        displayName:
          metadataName || email.split("@")[0] || "Unnamed user",
        createdAt: user.created_at,
        lastSignInAt: user.last_sign_in_at ?? null,
      },
      statistics: {
        interviewCount: interviews?.length ?? 0,
        averageScore,
      },
      interviews: interviews ?? [],
    });
  } catch (error) {
    console.error("Admin user profile API error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve user profile." },
      { status: 500 }
    );
  }
}
