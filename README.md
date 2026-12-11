# E-commerce Microservices

This repository is a pnpm/Turborepo monorepo for an e-commerce application. It contains the client and admin web apps, backend services, shared packages, and database packages.

## Create a new Turborepo starter

These steps create a separate starter project from scratch; this repository is already set up as a Turborepo.

1. Run the Turborepo generator:

   ```sh
   npx create-turbo@latest
   ```

2. Follow the prompts to choose a project name and package manager.
3. Change into the generated project directory and install its dependencies:

   ```sh
   cd <project-name>
   pnpm install
   ```

4. Start the generated apps:

   ```sh
   pnpm dev
   ```

## Requirements

- Node.js 24 or newer
- pnpm 11.25.0
- Docker with the Docker Compose plugin (for the local databases and Kafka)
- Clerk, Stripe, Google OAuth, and Cloudinary credentials for the features that use them

## First-time setup

1. Install dependencies from the repository root:

   ```sh
   pnpm install
   ```

2. Create the environment files listed in [Environment variables](#environment-variables) and fill them with your own local connection strings and credentials. Do not commit `.env` files or put real credentials in this README.

3. Start the local infrastructure as described in [Databases and Kafka](#databases-and-kafka).

4. Generate the Prisma client and apply the product database migrations:

   ```sh
   pnpm --filter @repo/product-db db:generate
   pnpm --filter @repo/product-db db:migrate
   ```

5. Start the services and web apps in separate terminals as described in [Run the project](#run-the-project).

## Databases and Kafka

The project has two application databases:

- **PostgreSQL** stores products and categories through Prisma.
- **MongoDB** stores orders through Mongoose.

Authentication is handled by Clerk, not a local database. Kafka is the event broker used by the services; it is infrastructure, not an application database.

### Start local PostgreSQL

For local development, create a PostgreSQL container with a database named `ecom_products`:

```sh
docker run --name ecom-postgres -e POSTGRES_USER=ecom -e POSTGRES_PASSWORD=change-me -e POSTGRES_DB=ecom_products -p 5432:5432 -v ecom-postgres-data:/var/lib/postgresql/data -d postgres:17
```

Set `DATABASE_URL` in both `packages/product-db/.env` and `apps/product-service/.env`. Use the same connection string in each file, for example:

```dotenv
DATABASE_URL="postgresql://ecom:change-me@localhost:5432/ecom_products?schema=public"
```

The `packages/product-db/.env` file is used by Prisma commands; `apps/product-service/.env` is loaded when the product service starts.

Generate Prisma's client and create/update the schema:

```sh
pnpm --filter @repo/product-db db:generate
pnpm --filter @repo/product-db db:migrate
```

To browse the data in Prisma Studio:

```sh
pnpm --filter @repo/product-db db:studio
```

---

The original Turborepo starter information is retained below. The project-specific instructions above describe this repository's actual apps and commands.

<details>
<summary>Original Turborepo starter README</summary>

# Turborepo starter

This Turborepo starter is maintained by the Turborepo core team.

## Using this example

Run the following command:

```sh
npx create-turbo@latest
```

## What's inside?

This Turborepo includes the following packages/apps:

### Apps and Packages

- `docs`: a [Next.js](https://nextjs.org/) app
- `web`: another [Next.js](https://nextjs.org/) app
- `@repo/ui`: a stub React component library shared by both `web` and `docs` applications
- `@repo/eslint-config`: `eslint` configurations (includes `@next/eslint-plugin-next` and `eslint-config-prettier`)
- `@repo/typescript-config`: `tsconfig.json`s used throughout the monorepo

Each package/app is 100% [TypeScript](https://www.typescriptlang.org/).

### Utilities

This Turborepo has some additional tools already setup for you:

- [TypeScript](https://www.typescriptlang.org/) for static type checking
- [ESLint](https://eslint.org/) for code linting
- [Prettier](https://prettier.io) for code formatting

### Build

To build all apps and packages, run the following command:

With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed (recommended):

```sh
cd my-turborepo
turbo build
```

Without global `turbo`, use your package manager:

```sh
cd my-turborepo
npx turbo build
pnpm exec turbo build
pnpm exec turbo build
```

You can build a specific package by using a [filter](https://turborepo.dev/docs/crafting-your-repository/running-tasks#using-filters):

With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed:

```sh
turbo build --filter=docs
```

Without global `turbo`:

```sh
npx turbo build --filter=docs
pnpm exec turbo build --filter=docs
pnpm exec turbo build --filter=docs
```

### Develop

To develop all apps and packages, run the following command:

With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed (recommended):

```sh
cd my-turborepo
turbo dev
```

Without global `turbo`, use your package manager:

```sh
cd my-turborepo
npx turbo dev
pnpm exec turbo dev
pnpm exec turbo dev
```

You can develop a specific package by using a [filter](https://turborepo.dev/docs/crafting-your-repository/running-tasks#using-filters):

With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed:

```sh
turbo dev --filter=web
```

Without global `turbo`:

```sh
npx turbo dev --filter=web
pnpm exec turbo dev --filter=web
pnpm exec turbo dev --filter=web
```

### Remote Caching

> [!TIP]
> Vercel Remote Cache is free for all plans. Get started today at [vercel.com](https://vercel.com/signup?utm_source=remote-cache-sdk&utm_campaign=free_remote_cache).

Turborepo can use a technique known as [Remote Caching](https://turborepo.dev/docs/core-concepts/remote-caching) to share cache artifacts across machines, enabling you to share build caches with your team and CI/CD pipelines.

By default, Turborepo will cache locally. To enable Remote Caching you will need an account with Vercel. If you don't have an account you can [create one](https://vercel.com/signup?utm_source=turborepo-examples), then enter the following commands:

With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed (recommended):

```sh
cd my-turborepo
turbo login
```

Without global `turbo`, use your package manager:

```sh
cd my-turborepo
npx turbo login
pnpm exec turbo login
pnpm exec turbo login
```

This will authenticate the Turborepo CLI with your [Vercel account](https://vercel.com/docs/concepts/personal-accounts/overview).

Next, you can link your Turborepo to your Remote Cache by running the following command from the root of your Turborepo:

With [global `turbo`](https://turborepo.dev/docs/getting-started/installation#global-installation) installed:

```sh
turbo link
```

Without global `turbo`:

```sh
npx turbo link
pnpm exec turbo link
pnpm exec turbo link
```

## Useful Links

Learn more about the power of Turborepo:

- [Tasks](https://turborepo.dev/docs/crafting-your-repository/running-tasks)
- [Caching](https://turborepo.dev/docs/crafting-your-repository/caching)
- [Remote Caching](https://turborepo.dev/docs/core-concepts/remote-caching)
- [Filtering](https://turborepo.dev/docs/crafting-your-repository/running-tasks#using-filters)
- [Configuration Options](https://turborepo.dev/docs/reference/configuration)
- [CLI Usage](https://turborepo.dev/docs/reference/command-line-reference)

</details>

### Start local MongoDB

For local development, start a MongoDB container:

```sh
docker run --name ecom-mongodb -p 27017:27017 -v ecom-mongo-data:/data/db -d mongo:8
```

Set the connection string in `apps/order-service/.env`:

```dotenv
MONGODB_URL="mongodb://localhost:27017/ecom_orders"
```

The order service connects to MongoDB when it starts and loads `MONGODB_URL` from `apps/order-service/.env`. No schema migration command is required. A `packages/order-db/.env` file is not loaded by the current service startup command.

### Start Kafka

From the repository root, start the Kafka cluster and its UI:

```sh
docker compose -f packages/kafka/docker-compose.yml up -d
```

The local services connect to Kafka on `localhost:9094`, `localhost:9095`, and `localhost:9096`. The Kafka UI is available at [http://localhost:8080](http://localhost:8080).

Stop the containers when finished:

```sh
docker compose -f packages/kafka/docker-compose.yml down
```

## Environment variables

Create `.env` files in the locations below. The app and database packages load their own environment files; putting a variable in the repository-root `.env` will not automatically make it available to them.

| File | Variables |
| --- | --- |
| `packages/product-db/.env` | `DATABASE_URL` |
| `apps/product-service/.env` | `DATABASE_URL`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY` |
| `apps/order-service/.env` | `MONGODB_URL`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY` |
| `apps/auth-service/.env` | `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY` |
| `apps/payment-service/.env` | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY` |
| `apps/email-service/.env` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` |
| `apps/client/.env` | `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_PRODUCT_SERVICE_URL`, `NEXT_PUBLIC_ORDER_SERVICE_URL`, `NEXT_PUBLIC_PAYMENT_SERVICE_URL`; optional Clerk sign-in/sign-up and fallback redirect variables |
| `apps/admin/.env` | `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_PRODUCT_SERVICE_URL`, `NEXT_PUBLIC_ORDER_SERVICE_URL`, `NEXT_PUBLIC_AUTH_SERVICE_URL`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`; optional Clerk sign-in and fallback redirect variables |

Set the Clerk secret and publishable keys from your Clerk application in each app/service that uses Clerk. The Next.js apps use `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`; backend services use `CLERK_PUBLISHABLE_KEY`. Optional redirect settings are `NEXT_PUBLIC_CLERK_SIGN_IN_URL` and `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` for the admin, and those plus `NEXT_PUBLIC_CLERK_SIGN_UP_URL` and `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` for the client.

For Stripe, set the server-side secret and webhook signing secret. The client currently uses a hard-coded test-mode publishable key in `apps/client/src/components/StripePaymentForm.tsx`; to use a different Stripe account, replace it with that account's matching publishable key. The `STRIPE_PUBLISHABLE_KEY` value in the payment-service environment is not currently read by the code.

For Cloudinary product image uploads, set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` and create an unsigned upload preset named `microservice-ecom` in Cloudinary, matching the preset name used by the admin app. Use your Google OAuth credentials for email delivery. For local development, the frontend service URLs should point to the running services:

| Service | Local URL |
| --- | --- |
| Product | `http://localhost:8000` |
| Order | `http://localhost:8001` |
| Payment | `http://localhost:8002` |
| Auth | `http://localhost:8003` |

For example, set `NEXT_PUBLIC_PRODUCT_SERVICE_URL` to `http://localhost:8000`. Only set variables required for the features you intend to run.

## Run the project

Start each command from the repository root, in its own terminal. Start Kafka and both databases first.

### Backend services

```sh
pnpm --filter product-service dev
pnpm --filter order-service dev
pnpm --filter payment-service dev
pnpm --filter auth-service dev
pnpm --filter email-service dev
```

The email service consumes Kafka events and does not expose an HTTP endpoint. Configure its Google OAuth variables if you want it to send email.

### Web apps

```sh
pnpm --filter client dev
pnpm --filter admin dev
```

The client runs at [http://localhost:3002](http://localhost:3002); the admin app runs at [http://localhost:3003](http://localhost:3003). The product, order, payment, and auth services expose health endpoints at `/health` on their respective ports. For example, open [http://localhost:8000/health](http://localhost:8000/health) to check the product service. The email service is a Kafka consumer and has no HTTP health endpoint.

To run all workspace `dev` tasks with Turborepo instead, use `pnpm dev`. Each app/service must still have its required environment variables and infrastructure available.

## Build and checks

Build workspace packages and apps that currently define a `build` script:

```sh
pnpm build
```

At present, the client, admin, and payment service define production build scripts. The auth, email, order, and product services currently define development scripts but no production `build` scripts, so `pnpm build` does not produce production artifacts for those services.

Build an individual supported app/service:

```sh
pnpm --filter client build
pnpm --filter admin build
pnpm --filter payment-service build
```

Run the workspace TypeScript checks with:

```sh
pnpm check-types
```

## Repository layout

- `apps/client` and `apps/admin`: Next.js web applications
- `apps/auth-service`, `apps/email-service`, `apps/order-service`, `apps/payment-service`, `apps/product-service`: backend services
- `packages/product-db`: PostgreSQL/Prisma schema and client
- `packages/order-db`: MongoDB/Mongoose models and connection
- `packages/kafka`: Kafka client helpers and local Kafka Compose configuration
- `packages/types`, `packages/eslint-config`, `packages/typescript-config`: shared workspace packages

## Useful commands

```sh
pnpm build
pnpm dev
pnpm lint
pnpm check-types
pnpm --filter @repo/product-db db:studio
```
