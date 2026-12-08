import { NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/auth-helpers";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

export async function GET() {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json(
      { success: false, message: auth.message },
      { status: auth.status }
    );
  }

  try {
    const stats = await getAdminDashboardStats();
    return NextResponse.json({ success: true, data: stats }, { status: 200 });
  } catch (err) {
    console.error("GET /api/admin/stats error:", err);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
