import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { consumeRateLimit } from "@/lib/rate-limit"

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/sign-in",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "อีเมล", type: "email" },
        password: { label: "รหัสผ่าน", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const normalizedEmail = String(credentials.email).trim().toLowerCase();
        const loginLimit = consumeRateLimit(`login:${normalizedEmail}`, {
          limit: 8,
          windowMs: 15 * 60 * 1000,
        });
        if (!loginLimit.allowed) return null;

        const user = await prisma.user.findUnique({
          where: { email: normalizedEmail }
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
          name: user.name,
          username: user.username,
          image: user.image,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        const authenticatedUser = user as typeof user & {
          role?: string;
          username?: string | null;
          image?: string | null;
        };
        token.id = user.id
        token.role = authenticatedUser.role
        token.username = authenticatedUser.username
        token.image = authenticatedUser.image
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
        const applicationUser = session.user as typeof session.user & {
          role?: string;
          username?: string;
        };
        session.user.id = token.id as string
        applicationUser.role = token.role as string
        applicationUser.username = token.username as string
        session.user.image = (token.image as string) || null
      }
      return session
    },
  },
})
