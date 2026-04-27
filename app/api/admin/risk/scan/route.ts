import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { scanRisk } from "@/lib/risk";

export async function POST() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await scanRisk();
  return NextResponse.json(result);
}
