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