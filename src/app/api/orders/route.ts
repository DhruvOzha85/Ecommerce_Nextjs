import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-helpers";
import { getAdminOrders, getUserOrders } from "@/lib/services/order.service";

export async function GET(request: NextRequest) {
  const auth = await requireAuth();
  if (!auth.authorized) {
    return NextResponse.json(
      { success: false, message: auth.message },
      { status: auth.status }
    );
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    if (auth.user.role === "ADMIN") {
      const status = searchParams.get("status") || "ALL";
      const search = searchParams.get("search") || undefined;
      const page = Number.parseInt(searchParams.get("page") || "1", 10) || 1;
      const limit = Number.parseInt(searchParams.get("limit") || "15", 10) || 15;
      const result = await getAdminOrders({ status, search, page, limit });
      return NextResponse.json({ success: true, ...result }, { status: 200 });
    }

    const filter = searchParams.get("filter") || "all";
    const orders = await getUserOrders(auth.user.id, filter);
    return NextResponse.json({ success: true, data: orders }, { status: 200 });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
