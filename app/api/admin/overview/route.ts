import { NextResponse, connection } from "next/server";
import { getAdminUser } from "../../../../lib/admin-auth";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

const PAGE_SIZE = 1000;

export async function GET() {
  await connection();
  try {
    // Verify owner access first.
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized access." },
        { status: 401 }
      );
    }

    // Count registered users.
    let totalUsers = 0;
    let userPage = 1;

    while (true) {
      const { data, error } =
        await supabaseAdmin.auth.admin.listUsers({
          page: userPage,
          perPage: PAGE_SIZE,
        });

      if (error) throw error;

      const users = data.users ?? [];
      totalUsers += users.length;

      if (users.length < PAGE_SIZE) break;
      userPage++;
    }

    // Count completed interviews.
    const { count: totalInterviews, error: countError } =
      await supabaseAdmin
        .from("interview_results")
        .select("id", { count: "exact", head: true });

    if (countError) throw countError;

    // Calculate average score.
    let totalScore = 0;
    let scoredInterviews = 0;
    let scoreOffset = 0;

    while (true) {
      const { data, error } = await supabaseAdmin
        .from("interview_results")
        .select("overall_score")
        .not("overall_score", "is", null)
        .range(scoreOffset, scoreOffset + PAGE_SIZE - 1);

      if (error) throw error;

      const results = data ?? [];

      for (const result of results) {
        totalScore += result.overall_score;
        scoredInterviews++;
      }

      if (results.length < PAGE_SIZE) break;
      scoreOffset += PAGE_SIZE;
    }

    const averageScore =
      scoredInterviews > 0
        ? Math.round(totalScore / scoredInterviews)
        : 0;

    // Count unique users active in the last 7 days.
    const sevenDaysAgo = new Date(
      Date.now() - 7 * 24 * 60 * 60 * 1000
    ).toISOString();

    const activeUserIds = new Set<string>();
    let activityOffset = 0;

    while (true) {
      const { data, error } = await supabaseAdmin
        .from("interview_results")
        .select("user_id")
        .gte("created_at", sevenDaysAgo)
        .range(activityOffset, activityOffset + PAGE_SIZE - 1);

      if (error) throw error;

      const results = data ?? [];

      for (const result of results) {
        if (result.user_id) {
          activeUserIds.add(result.user_id);
        }
      }

      if (results.length < PAGE_SIZE) break;
      activityOffset += PAGE_SIZE;
    }

    return NextResponse.json({
      totalUsers,
      totalInterviews: totalInterviews ?? 0,
      activeUsers: activeUserIds.size,
      averageScore,
    });
  } catch (error) {
    console.error("Admin overview API error:", error);

    return NextResponse.json(
      { error: "Unable to load admin overview." },
      { status: 500 }
    );
  }
}
