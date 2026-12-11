import { Hono } from "hono";
import stripe from "../utils/stripe.js";
import { shouldBeUser } from "../middleware/authMiddleware.js";
import type { CartItemType } from "@repo/types";
import { getStripeProductPrice } from "../utils/stripeProducts.js";

const sessionRoute = new Hono<{ Variables: { userId: string } }>();

sessionRoute.post("/create-checkout-session", shouldBeUser, async (c) => {
  const userId = c.get("userId");
  const { cart }: { cart: CartItemType[] } = await c.req.json();
  const lineItems = await Promise.all(
    cart.map(async (item) => {
      const unitAmout = await getStripeProductPrice(item.id);
      return {
        price_data: {
          currency: "usd",
          product_data: {
            name: item.name,
          },
          unit_amount: unitAmout as number,
        },
        quantity: item.quantity,
      };
    }),
  );
  try {
    const session = await stripe.checkout.sessions.create({
      line_items: lineItems,
      client_reference_id: userId,
      mode: "payment",
      ui_mode: "custom",
      return_url:
        "http://localhost:3002/return?session_id={CHECKOUT_SESSION_ID}",
    });

    return c.json({ checkoutSessionClientSecret: session.client_secret });
  } catch (error) {
    console.log(error);
    return c.json({ error });
  }
});

sessionRoute.get("/:session_id", async (c) => {
  const { session_id } = c.req.param();
  const session = await stripe.checkout.sessions.retrieve(
    session_id as string,
    {
      expand: ["line_items"],
    },
  );

  // console.log(session);

  return c.json({
    status: session.status,
    paymentStatus: session.payment_status,
  });
});

export default sessionRoute;
