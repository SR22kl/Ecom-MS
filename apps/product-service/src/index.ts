import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { clerkMiddleware, getAuth } from "@clerk/express";
import { shouldBeUser } from "./middleware/authMiddleware.js";
import productRoute from "./routes/productRoute.js";
import categoryRoute from "./routes/categoryRoute.js";
import { consumer, producer } from "./utils/kafka.js";

const app = express();
const PORT = 8000;

app.use(express.json());

// Clerk middleware first
app.use(clerkMiddleware({ debug: true }));

app.use(
  cors({
    origin: ["http://localhost:3002", "http://localhost:3003"],
    credentials: true,
  }),
);

app.get("/health", (req: Request, res: Response) => {
  return res.status(200).json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: Date.now(),
  });
});

app.get("/test", shouldBeUser, (req: Request, res: Response) => {
  return res.status(200).json({
    status: "ok",
    userId: getAuth(req).userId,
    message: "Product Service Authenticated",
  });
});

app.use("/products", productRoute);
app.use("/categories", categoryRoute);

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.log(err);
  res.status(500).json({
    status: "error",
    message: err.message || "Internal Server Error",
  });
  next();
});

app.get("/", (req: Request, res: Response) => {
  res.send("Product service is live");
});

const start = async () => {
  try {
    Promise.all([await producer.connect(), consumer.connect()]);
    app.listen(PORT, () => {
      console.log(`Product service is running on port:${PORT}`);
    });
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

start();
