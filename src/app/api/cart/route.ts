import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-helpers";
import {
  getUserCart,
  mergeGuestCart,
  saveUserCart,
} from "@/lib/services/cart.service";
import { cartPutSchema } from "@/lib/validations/cart";

export async function GET() {
  const auth = await requireAuth();
  if (!auth.authorized) {
    return NextResponse.json(
      { success: false, message: auth.message },
      { status: auth.status }
    );
  }

  try {
    const items = await getUserCart(auth.user.id);
    return NextResponse.json({ success: true, data: items }, { status: 200 });
  } catch (err) {
    console.error("GET /api/cart error:", err);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Malformed JSON request body" },
      { status: 400 }
    );
  }

  const auth = await requireAuth();
  if (!auth.authorized) {
    return NextResponse.json(
      { success: false, message: auth.message },
      { status: auth.status }
    );
  }

  const parsed = cartPutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid cart payload",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const items =
      parsed.data.mode === "merge"
        ? await mergeGuestCart(auth.user.id, parsed.data.items)
        : await saveUserCart(auth.user.id, parsed.data.items);

    return NextResponse.json({ success: true, data: items }, { status: 200 });
  } catch (err) {
    console.error("PUT /api/cart error:", err);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
