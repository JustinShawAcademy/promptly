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