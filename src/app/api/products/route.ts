import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { createProduct, getProducts } from "@/lib/services/product.service";
import {
  type ProductFieldName,
  productSchema,
} from "@/lib/validations/product";

function formatZodErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Partial<Record<ProductFieldName, string>> = {};
  for (const issue of issues) {
    const key = issue.path[0] as ProductFieldName | undefined;
    if (key && !errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const rawCategory = searchParams.get("category")?.trim() || undefined;
    const rawSubCategory = searchParams.get("subCategory")?.trim() || undefined;
    const rawBrand = searchParams.get("brand")?.trim() || undefined;
    const rawSearch = searchParams.get("search")?.trim() || undefined;
    const rawSort = searchParams.get("sort")?.trim();
    const sort =
      rawSort === "price_asc" ||
      rawSort === "price_desc" ||
      rawSort === "rating" ||
      rawSort === "newest"
        ? rawSort
        : undefined;
    const rawPage = searchParams.get("page");
    const rawLimit = searchParams.get("limit");

    let page = 1;
    if (rawPage !== null) {
      const parsedPage = Number(rawPage);
      if (!Number.isInteger(parsedPage) || parsedPage < 1) {
        return NextResponse.json(
          { success: false, message: "Invalid page query parameter" },
          { status: 400 }
        );
      }
      page = parsedPage;
    }

    let limit = 12;
    if (rawLimit !== null) {
      const parsedLimit = Number(rawLimit);
      if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid limit query parameter (must be 1–50)",
          },
          { status: 400 }
        );
      }
      limit = parsedLimit;
    }

    const result = await getProducts({
      category: rawCategory,
      subCategory: rawSubCategory,
      brand: rawBrand,
      search: rawSearch,
      sort,
      page,
      limit,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Malformed JSON request body" },
      { status: 400 }
    );
  }

  const auth = await requireAdmin();
  if (!auth.authorized) {
    return NextResponse.json(
      { success: false, message: auth.message || "Unauthorized" },
      { status: auth.status ?? 401 }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { success: false, message: "Request body must be a JSON object" },
      { status: 400 }
    );
  }

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid product data",
        errors: formatZodErrors(parsed.error.issues),
      },
      { status: 400 }
    );
  }

  try {
    const created = await createProduct(parsed.data);

    revalidatePath("/products");
    revalidatePath(`/products/${created.id}`);
    revalidatePath("/admin/products");

    return NextResponse.json(
      { success: true, data: created },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
