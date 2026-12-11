import { clerkPlugin } from "@clerk/fastify";
import Fastify from "fastify";
import { shouldBeUser } from "./middleware/authMiddleware.js";
import { connectToOrderDB } from "@repo/order-db";
import { orderRoutes } from "./routes/orderRoute.js";
import { consumer, producer } from "./utils/kafka.js";
import { runKafkaSubscriptions } from "./utils/subscription.js";

const fastify = Fastify();

fastify.register(clerkPlugin);

fastify.get("/", (request, reply) => {
  return reply.send("Order service is live");
});

fastify.get("/health", (request, reply) => {
  return reply.status(200).send({
    status: "ok",
    uptime: process.uptime(),
    timestamp: Date.now(),
  });
});

fastify.get("/test", { preHandler: shouldBeUser }, (request, reply) => {
  return reply.send({
    message: "Order service authenticated!",
    user: request.userId,
  });
});

fastify.register(orderRoutes);

const start = async () => {
  try {
    Promise.all([
      await connectToOrderDB(),
      await producer.connect(),
      await consumer.connect(),
    ]);
    await runKafkaSubscriptions();
    await fastify.listen({ port: 8001 });
    console.log("Order service is running on port 8001");
  } catch (err) {
    console.log(err);
    process.exit(1);
  }
};
start();