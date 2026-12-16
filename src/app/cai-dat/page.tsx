import React from "react";
import { prisma } from "@/lib/prisma";
import { SettingsClient } from "@/components/settings/SettingsClient";

export const dynamic = "force-dynamic";

export default async function CaiDatPage() {
  const tutor = await prisma.user.findFirst();

  return (
    <SettingsClient
      initialTutor={{
        fullName: tutor?.fullName ?? "Nguyễn Ngọc Mai",
        displayName: tutor?.displayName ?? "cô Mai",
        schoolYear: tutor?.schoolYear ?? "2025–2026",
        email: tutor?.email ?? "gia.su@mathtutor11.vn",
      }}
      geminiConfigured={Boolean(process.env.GEMINI_API_KEY?.trim())}
      supabaseConfigured={Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim())}
    />
  );
}
