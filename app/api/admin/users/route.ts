
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getAdminUser } from "../../../../lib/admin-auth";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export async function GET() {
  await connection();
  try {
    // Verify owner access before retrieving any admin data.
    const adminUser = await getAdminUser();

    if (!adminUser) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Retrieve all registered users.
    const users: any[] = [];
    let page = 1;
    const perPage = 1000;

    while (true) {
      const { data, error } =
        await supabaseAdmin.auth.admin.listUsers({
          page,
          perPage,
        });

      if (error) {
        throw error;
      }

      users.push(...data.users);

      if (data.users.length < perPage) {
        break;
      }

      page++;
    }

    // Retrieve interview results.
    const interviewRows: {
      user_id: string;
      overall_score: number | null;
    }[] = [];

    let offset = 0;
    const batchSize = 1000;

    while (true) {
      const { data, error } = await supabaseAdmin
        .from("interview_results")
        .select("user_id, overall_score")
        .range(offset, offset + batchSize - 1);

      if (error) {
        throw error;
      }

      interviewRows.push(...data);

      if (data.length < batchSize) {
        break;
      }

      offset += batchSize;
    }

    // Calculate interview statistics for each user.
    const stats = new Map<
      string,
      { count: number; totalScore: number; scoredCount: number }
    >();

    for (const interview of interviewRows) {
      if (!interview.user_id) continue;

      const current = stats.get(interview.user_id) ?? {
        count: 0,
        totalScore: 0,
        scoredCount: 0,
      };

      current.count++;

      if (typeof interview.overall_score === "number") {
        current.totalScore += interview.overall_score;
        current.scoredCount++;
      }

      stats.set(interview.user_id, current);
    }

    // Combine account information and interview statistics.
    const result = users
      .map((user) => {
        const userStats = stats.get(user.id);

        const email = user.email ?? "";

        const metadataName =
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : typeof user.user_metadata?.name === "string"
              ? user.user_metadata.name
              : "";

        return {
          id: user.id,
          email,
          displayName:
            metadataName || email.split("@")[0] || "Unnamed user",
          createdAt: user.created_at,
          lastSignInAt: user.last_sign_in_at ?? null,
          interviewCount: userStats?.count ?? 0,
          averageScore:
            userStats && userStats.scoredCount > 0
              ? Math.round(
                  userStats.totalScore / userStats.scoredCount
                )
              : 0,
        };
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );

    return NextResponse.json({ users: result });
  } catch (error) {
    console.error("Admin users API error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve users." },
      { status: 500 }
    );
  }
}
