import { getAuth } from "@clerk/express";
import { NextFunction, Request, Response } from "express";
import type { CustomJwtSessionClaims } from "@repo/types";

export const shouldBeUser = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const auth = getAuth(req);
  const userId = auth.userId;

  if (!auth.isAuthenticated || !userId) {
    return res.status(401).json({
      status: "error",
      message: "You are not logged in!",
    });
  }

  next();
};
export const shouldBeAdmin = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const auth = getAuth(req);
  const userId = auth.userId;

  if (!auth.isAuthenticated || !userId) {
    return res.status(401).json({
      status: "error",
      message: "You are not logged in!",
    });
  }

  const claims = auth.sessionClaims as CustomJwtSessionClaims;

  if (claims.metadata?.role !== "admin") {
    return res.status(403).send({
      message: "You are not authorized!",
    });
  }

  (req as Request & { userId: string }).userId = userId;
  
  return next();
};
