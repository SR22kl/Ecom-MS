import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import type { CustomJwtSessionClaims } from "@repo/types";

type AdminAuth = {
  userId: string;
  sessionClaims: CustomJwtSessionClaims;
};

export const requireAdmin = async (): Promise<AdminAuth> => {
  const { userId, sessionClaims } = await auth.protect();

  const userRole = (sessionClaims as CustomJwtSessionClaims).metadata?.role;

  if (!userId || userRole !== "admin") {
    redirect("/unauthorized");
  }

  return {
    userId,
    sessionClaims: sessionClaims as CustomJwtSessionClaims,
  };
};
