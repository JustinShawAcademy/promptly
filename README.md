## 01: Setup
### Setting up the Next.js project
Using the [Next.js Quick start](https://nextjs.org/docs/app/getting-started/installation#quick-start), to start a project, run:
```bash
npx create-next-app@16.1.6 --yes
```
> Note: you could use `npx create-next-app@lastest` to use the lastest version of what's out in the time you're reading this. However, I will be using version 16.1.6

After running the bash above, the `package.json` should look like this:
```json
{
  "name": "promptly",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  },
  "dependencies": {
    "next": "16.1.6",
    "react": "19.2.3",
    "react-dom": "19.2.3"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "babel-plugin-react-compiler": "1.0.0",
    "eslint": "^9",
    "eslint-config-next": "16.1.6",
    "tailwindcss": "^4",
    "typescript": "^5"
  }
}
```

### Setting up shadcn components
Reading the [shadcn introduction](https://ui.shadcn.com/docs), it notes that it is not a component library, rather how we are going to build our own component library. 

To [install](https://ui.shadcn.com/docs/installation) the latest version of shadcn, run:
```bash
npx shadcn@latest init
```
> Note: you can check what version is the latest for you by running npx shadcn@latest --verion. The version that I am using is `3.8.5`

Select the `Neural` color in the wizard. After intallation, there will be a few changes to our repo.
- `package.json` will add and change some depenacies
- `src/global.css` will modify, adding variables we can use in our project and well as dark mode rules
- `components.json` is added
- `src/lib/utils.ts` is added
    - It has a `cn` function that we can use whenever we need to safely merge or add dynamic tailwind classes

Now adding [components](https://ui.shadcn.com/docs/components), we're going to add the [button](https://ui.shadcn.com/docs/components/radix/button) component first.
To do so, run:
```bash
npx shadcn@latest add button
```
Now we can find the button component in `src/components/ui/button.tsx`. 

The cool things about shadcn components are that they're open code meaning they are able for us to modify and build as much as we want. They're not bundeld in a Node.js package.

To run our app:
```bash
npm run dev
```
and then we can open `localhost:3000` to see our app.

Now let's modify `src/app/page.tsx` to see some changes. To add our own code, we delete everything in `page.tsx` and add
```jsx
import React from 'react'

const Page = () => {
  return (
    <div className="text-rose-500">Page</div>
  )
}

export default Page
```
Now in `localhost:3000`, we see the red text page in the top right of the screen.

Now we want to add all shadcn components. To do so, run:
```bash
npx shadcn@lastest add --all
```

That's it for initialing and getting the project started. We can save it to git:
```bash
git add .
git commit -m "01: setup"
```

## 02: Database
Now we are ready to setup our database.

1. We're going to start by adding a connect URL using a PostgreSQL database provided by Neon.
2. We then set up a Prisma (our ORM)
    - Add a schema
    - Basic migrations
    - Database studio
    - Database reset, in case something goes wrong.

### 2.1: Setting up Neon
Using [Neon](https://neon.com/), create an account and setup a project using PostgreSQL 17. After that, connect the database by copying it's connnection string snippt.

Then in our project root, create a `.env` file to store that string in a variable called `DATABASE_URL`. 

### 2.2: Setting up Prisma
Reading [Prisma](https://www.prisma.io/)'s guide on [How to use Prisma ORM with Next.js](https://www.prisma.io/docs/guides/frameworks/nextjs), we go onto step 2.

#### Installing the depencies
```bash
npm install prisma tsx --save-dev
npm install @prisma/client
```
> Note: the version of prisma that I am using is ^7.4.1

#### Initializing prisma
```bash
npx prisma init
```

This will create two things:

> Note: to see prisma syntax color, install the prisma VSCode extension

1. `./prisma/schema.prisma`
```prisma
generator client {
  provider = "prisma-client-js"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}
```
2. `./prisma.config.ts`
```ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
   url: process.env["DATABASE_URL"],
  },
});
```

#### Defining [Prisma Schema](https://www.prisma.io/docs/guides/frameworks/nextjs#22-define-your-prisma-schema)

In `./prisma/schema.prisma`, add:
```prisma
model User { 
  id    Int     @id @default(autoincrement()) 
  email String  @unique
  name  String?
  posts Post[]
} 
model Post { 
  id        Int     @id @default(autoincrement()) 
  title     String
  content   String?
  published Boolean @default(false) 
  authorId  Int
  author    User    @relation(fields: [authorId], references: [id]) 
} 
```

### 2.3: Loading `.env` in Prisma
Even though Next.js loads environment variables automatically for our website code, it doesn't load them for the Prisma CLI's configuration file.
Because `prisma.config.ts` has `import "dotenv/config";`, If we don't install the `dotenv` package, the line will throw an error the next time we try to run a prisma command. 

Therefore we install `dotenv`:
```bash
npm install --save-dev dotenv
```

In our `prisma.config.ts`, we can move from the old Node.js `process.env` and use Prisma 7 special helper function, `env()`
```ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config"; // Added 'env' here

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // This is the Prisma 7 idiomatic way
    url: env("DATABASE_URL"), 
  },
});
```
This will help with build in vaildation:

* `process.env`: If you forget to put `DATABASE_URL` in your `.env` file, Prisma might give you a confusing "Connection failed" error or just crash silently later.
* `env()`: The env() helper is designed to fail fast. If the variable is missing, it will immediately throw a clear error like: `Environment variable not found: DATABASE_URL`. This saves you from hunting for bugs.

Now we can run a test command to check if everything is working as expected:
```bash
npx prisma validate
```

### 2.4: Run migrations and generate Prisma Client
How do we commit this? If we go back to our Neon project dashboard, we don't see there is anything related to our project. We can do this with:
```bash
npx prisma migrate dev
```

Two things now happened.
1. It synchronized our database from Neon to the schema (now our Neon database has the same schema)
2. It created a migrations folder in our project. (`.prisma/migrations`)

Now if we check Neon and our Promptly project, we can see that the Tables are synced.

If `npx prisma migrate dev` was building the road (database tables), the next step will be for building the map (typescript types, so our code knows where the roads are and enables `prisma.` Intellisense to help us)
```bash
npx prisma generate
```

This will create code in `src/generated/prisma` which powers our database queries 

### 2.5: Seeding the database
Reading [2.4](https://www.prisma.io/docs/guides/frameworks/nextjs#25-seed-the-database), we can add some seed data to populate the database with sample users and sample posts.

To do so, we create a new file called `seed.ts` in the `./prisma` directory:

```ts
import { PrismaClient, Prisma } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const userData: Prisma.UserCreateInput[] = [
  {
    name: "Alice",
    email: "alice@prisma.io",
    posts: {
      create: [
        {
          title: "Join the Prisma Discord",
          content: "https://pris.ly/discord",
          published: true,
        },
        {
          title: "Prisma on YouTube",
          content: "https://pris.ly/youtube",
        },
      ],
    },
  },
  {
    name: "Bob",
    email: "bob@prisma.io",
    posts: {
      create: [
        {
          title: "Follow Prisma on Twitter",
          content: "https://www.twitter.com/prisma",
          published: true,
        },
      ],
    },
  },
];

export async function main() {
  for (const u of userData) {
    await prisma.user.create({ data: u });
  }
}

main();
```

Notice the error on the second line (`import { PrismaPg } from "@prisma/adapter-pg";`) says `Cannot find module '@prisma/adapter-pg' or its corresponding type declarations`. This is because Prisma does not install the adapter for us. To fix this we would run `npm install @prisma/adapter-pg pg`, however, the code above (from the Prisma docs) assumes we're using generic PostgreSQL rather than Neon, our "Serverless" database.

Therefore, While `@prisma/adapter-pg` will work with Neon, it is not the best choice. Prisma and Neon worked together to build a specific adapter called `@prisma/adapter-neon`.

- `adapter-pg` (Standard): Can be slow in Next.js/Vercel and often hits "Too many connections" errors on Neon's free tier.
- `adapter-neon` (Serverless): Is built specifically for Neon. It is much faster and handles connections much better in serverless environments.

#### Installing the correct packages for Neon
```bash
npm install @prisma/adapter-neon @neondatabase/serverless
```

Now updating `prisma/seed.ts`, it's similar to the one in the docs, but swapped to use the Neon adapter instead of the PG adapter.

> **Note:** The Prisma docs use `PrismaPg` from `@prisma/adapter-pg`. Since we're using Neon, we swap it for `PrismaNeon` from `@prisma/adapter-neon`. The usage is the same — just pass a config object with `connectionString`.

```ts
import { PrismaClient, Prisma } from "../src/generated/prisma/client"; 
import { PrismaNeon } from "@prisma/adapter-neon";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL!; 

const adapter = new PrismaNeon({ connectionString });

const prisma = new PrismaClient({ adapter });

const userData: Prisma.UserCreateInput[] = [
  {
    name: "Alice",
    email: "alice@prisma.io",
    posts: {
      create: [
        { title: "Join the Prisma Discord", content: "https://pris.ly/discord", published: true },
        { title: "Prisma on YouTube", content: "https://pris.ly/youtube" },
      ],
    },
  },
  {
    name: "Bob",
    email: "bob@prisma.io",
    posts: {
      create: [
        { title: "Follow Prisma on Twitter", content: "https://www.twitter.com/prisma", published: true },
      ],
    },
  },
];

async function main() {
  console.log("Start seeding...");
  for (const u of userData) {
    const user = await prisma.user.create({ data: u });
    console.log(`Created user with id: ${user.id}`);
  }
  console.log("Seeding finished.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
```

Now, tell Prisma how to run this script by updating our `prisma.config.ts`:
```ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: `tsx prisma/seed.ts`, // adding seed
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
```

Since `tsx prisma/seed.ts` will use Typesrcipt to run the files directly, we must install it:
```bash
npm install --save-dev tsx
```

#### Sync and Seed
1. Generate the Client (Since you updated the provider and the schema):
```bash
npx prisma generate
```

2. Push the Schema (Just to be 100% sure your Neon DB is ready):
```bash
npx prisma db push
```

3. Run the Seed:
```bash
npx prisma db seed
```

We can now see the data in our Neon database on the Neon website dashboard. We can also see the data in our local database by running:
```bash
npx prisma studio
```

### 2.6: [Set up Prisma Client](https://www.prisma.io/docs/guides/frameworks/nextjs#26-set-up-prisma-client) (fetching data) 
Now that you have a database with some initial data, you can set up Prisma Client and connect it to your database.

At the root of your project, create a new `lib` directory and add a `prisma.ts` file to it.
```
touch src/lib/prisma.ts
```

Now adding the following code to our `lib/prisma.ts` file:

> **Note:** In Prisma v6, you just did `new PrismaClient()` — no adapter needed. In Prisma v7, you choose a **driver adapter** to control how the client connects. The docs use `PrismaPg` from `@prisma/adapter-pg`, but since we're using Neon, we swap it for `PrismaNeon` from `@prisma/adapter-neon` (same pattern as our seed file).

```ts
import { PrismaClient } from "@/generated/prisma/client"; 
import { PrismaNeon } from "@prisma/adapter-neon"; 
const globalForPrisma = global as unknown as {
  prisma: PrismaClient; 
}; 
const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL, 
}); 
const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter, 
  }); 
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma; 
export default prisma; 
```

#### Why `global` pattern?

During development, every time we save a file, Next.js **hot reloads**. It re-imports and re-executes your modules. If we just did `const prisma = new PrismaClient({ adapter })`, every hot reload would create a **new** `PrismaClient` with a **new** database connection pool. After a few saves, you'd have dozens of open connections and hit Neon's limit with a "Too many connections" error.

The fix is to store the client on Node.js's `global` object, the one thing that **survives** hot reloads:

```ts
// Give us a typed reference to `global` (which persists across hot reloads)
const globalForPrisma = global as unknown as { prisma: PrismaClient };

// Reuse the existing client if one exists, otherwise create a new one
const prisma = globalForPrisma.prisma || new PrismaClient({ adapter });

// Save it to global but only in development (production doesn't hot reload)
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

- **Development**: Reuses the same `PrismaClient` from `global` across hot reloads, preventing connection leaks.
- **Production**: Creates a fresh `PrismaClient` each time — this is fine because Next.js doesn't hot reload in production.

### 2.7 [Query your database with Prisma ORM](https://www.prisma.io/docs/guides/frameworks/nextjs#3-query-your-database-with-prisma-orm)
Now that we have an initialized Prisma Client, a connection to the database, and some initial data, we can start querying the data with Prisma ORM.

Inside `src/app/page.tsx`, we can add the following code:

```ts
import prisma from '@/lib/prisma'

const Page = async () => {
  const users = await prisma.user.findMany();
  return (
    <div>
      {JSON.stringify(users, null, 2)}
    </div>
  )
}

export default Page
```

> **Important:** `prisma.user.findMany()` returns a Promise, so we need `await` — and the component must be `async`. Without `await`, you'll just see the query spec object instead of actual data. This works because Next.js server components can be async functions.

This is a server component by default, meaning it runs on the server and can directly access the database. 

> **Note:** Server components are not the same as server-side rendering (SSR). **SSR** is a *rendering strategy* — it decides *when* your page's HTML is generated (per request vs. at build time). **Server Components (RSC)** are a *component type* — they run exclusively on the server, their code never ships to the browser, and they can directly access databases, filesystems, etc. Server components do render on the server and send the result to the client, but as a serialized React tree rather than raw HTML.

So far, we learned about:
- Adding schema to our database
- Basic migrations
- Seeding our database
- Database studio
- Querying our database

And now we will go over Database reset as it super useful for development, however, not really for production cases. 
For example, if we change the schema of our database and then migrate, we will have to reset our database to see the changes in our database. 

```bash
npx prisma migrate dev 
```
Will warm us because of the change in schema. Therefore there are cases when it's best to reset our database and start from scratch. 

We could manually delete the database, but that's not a good practice. Instead, we can use the following command:

```bash
npx prisma migrate reset 
```