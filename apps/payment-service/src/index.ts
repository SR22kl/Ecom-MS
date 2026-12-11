import { clerkMiddleware, getAuth } from "@hono/clerk-auth";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { shouldBeUser } from "./middleware/authMiddleware.js";
import sessionRoute from "./routes/sessionRoute.js";
import { cors } from "hono/cors";
import webHookRoute from "./routes/webhookRoute.js";
import { consumer, producer } from "./utils/kafka.js";
import { runKafkaSubscriptions } from "./utils/subscriptions.js";

const app = new Hono();
app.use("*", cors({ origin: ["http://localhost:3002"] }));
app.use("*", clerkMiddleware());

app.get("/", (c) => {
  return c.text("Payment service is live");
});

app.get("/health", (c) => {
  return c.json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: Date.now(),
  });
});

app.route("/sessions", sessionRoute);
app.route("/webhooks", webHookRoute);

app.get("/test", shouldBeUser, (c) => {
  return c.json({
    message: "Payment service is authenticated!",
    userId: getAuth(c).userId,
  });
});

// app.post("/create-stripe-product", shouldBeUser, async (c) => {
//   const res = await stripe.products.create({
//     id: "prod_123",
//     name: "Test Product",
//     description: "This is a test product",
//     default_price_data: {
//       currency: "usd",
//       unit_amount: 10 * 100,
//     },
//   });
//   return c.json(res);
// });

// app.get("/stripe-product-price", async (c) => {
//   const res = await stripe.prices.list({
//     product: "prod_123",
//   });
//   return c.json(res);
// });

const start = async () => {
  try {
    Promise.all([await producer.connect(), await consumer.connect()]);
    await runKafkaSubscriptions()
    serve(
      {
        fetch: app.fetch,
        port: 8002,
      },
      (info) => {
        console.log(`Payment service running on port ${info.port}`);
      },
    );
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

start();
