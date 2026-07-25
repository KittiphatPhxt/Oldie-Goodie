import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"

export const { handlers, signIn, signOut, auth, update } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/sign-in",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string }
        })

        if (!user) {
          return null
        }

        const passwordsMatch = await bcrypt.compare(
          credentials.password as string,
          user.password
        )

        if (!passwordsMatch) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name || `${(user as any).firstName || ''} ${(user as any).lastName || ''}`.trim(),
          username: (user as any).username,
          image: (user as any).image,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
        token.username = (user as any).username
        token.image = (user as any).image
      }
      
      if (trigger === "update" && session) {
        const updateData = session.user || session;
        if (updateData.name) token.name = updateData.name;
        if (updateData.username) token.username = updateData.username;
        if (updateData.image !== undefined) token.image = updateData.image;
      }
      
      // If username is missing (e.g. older logged in session), fetch and generate from DB
      if (!token.username && token.email) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { email: token.email as string }
          });
          if (dbUser) {
            let uname = dbUser.username;
            if (!uname) {
              const count = await prisma.user.count();
              uname = `Oldie_user${String(count).padStart(5, '0')}`;
              await prisma.user.update({
                where: { id: dbUser.id },
                data: { username: uname }
              });
            }
            token.username = uname;
            token.image = dbUser.image || null;
            if (!token.id) token.id = dbUser.id;
            if (!token.role) token.role = dbUser.role;
          }
        } catch (e) {
          console.error("Error fetching user in jwt callback:", e);
        }
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        ;(session.user as any).role = token.role as string
        ;(session.user as any).username = token.username as string
        session.user.image = (token.image as string) || null
      }
      return session
    },
  },
})
