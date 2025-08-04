import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { RateLimiterMemory } from "rate-limiter-flexible";
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Rate limiter - 5 intentos por IP cada 30 segundos
const rateLimiter = new RateLimiterMemory({
  points: 5,
  duration: 30,
});

// Función para obtener IP del cliente
function getClientIP(req) {
  return (
    req.headers?.['x-forwarded-for']?.split(',')[0] ||
    req.headers?.['x-real-ip'] ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    'unknown'
  );
}

// CONFIGURACIÓN PARA VERCEL
function getAuthUrl() {
  if (process.env.NEXTAUTH_URL) {
    return process.env.NEXTAUTH_URL;
  }
  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:3000';
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return 'https://tu-app.vercel.app';
}

const authUrl = getAuthUrl();
const isProduction = process.env.NODE_ENV === 'production';

console.log(`🔧 [AUTH CONFIG] URL: ${authUrl}, Prod: ${isProduction}`);

const cookieConfig = {
  sessionToken: {
    name: `${isProduction ? '__Secure-' : ''}next-auth.session-token`,
    options: {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: isProduction,
      domain: undefined,
      maxAge: 12 * 60 * 60,
    },
  },
  callbackUrl: {
    name: `${isProduction ? '__Secure-' : ''}next-auth.callback-url`,
    options: {
      sameSite: 'lax',
      path: '/',
      secure: isProduction,
      domain: undefined,
      maxAge: 12 * 60 * 60,
    },
  },
  csrfToken: {
    name: `${isProduction ? '__Host-' : ''}next-auth.csrf-token`,
    options: {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: isProduction,
      domain: undefined,
      maxAge: 12 * 60 * 60,
    },
  },
};

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Usuario", type: "text" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials, req) {
        const ip = getClientIP(req);
        try {
          await rateLimiter.consume(ip);
        } catch {
          console.log(`🚫 [RATE LIMIT] IP bloqueada: ${ip}`);
          throw new Error("Demasiados intentos. Intenta de nuevo más tarde.");
        }

        console.log(`🔑 [authorize] Intento login: ${credentials?.username} desde IP: ${ip}`);

        if (!credentials?.username || !credentials?.password) {
          throw new Error("Usuario o contraseña inválidos");
        }

        const username = credentials.username.trim();
        const password = credentials.password;

        try {
          const user = await prisma.user.findUnique({
            where: { 
              username: username 
            },
            include: {
              role: true
            }
          });

          const hash = user && user.password
            ? user.password
            : "$2a$10$C6UzMDM.H6dfI/f/IKcEeO";

          const valid = await bcrypt.compare(password, hash);
          
          if (!user || user.eliminado || !user.activo || !valid) {
            console.log(`❌ [authorize] Credenciales inválidas para ${username}`);
            throw new Error("Usuario o contraseña inválidos");
          }

          if (!user.role) {
            console.log(`❌ [authorize] Usuario ${username} sin rol asignado`);
            throw new Error("Usuario sin permisos asignados");
          }

          console.log(`✅ [authorize] Login OK: ${username} - Rol: ${user.role.name} (ID: ${user.role.id})`);
          await rateLimiter.delete(ip);

          await prisma.user.update({
            where: { id: user.id },
            data: { updateAt: new Date() }
          });
          
          return {
            id: user.id.toString(),
            email: user.email || user.username,
            name: user.nombreCompleto || user.username,
            username: user.username,
            roleId: user.role.id,
            roleName: user.role.name,
            codigo: user.codigo,
            nombreCompleto: user.nombreCompleto,
          };
        } catch (error) {
          console.error("❌ [authorize] Error en base de datos:", error);
          if (error.message.includes("Demasiados intentos") || 
              error.message.includes("Usuario o contraseña inválidos") ||
              error.message.includes("Usuario sin permisos")) {
            throw error;
          }
          throw new Error("Error del servidor. Intente más tarde.");
        }
      },
    }),
  ],

  pages: {
    signIn: "/login",
    error: "/login",
  },

  session: {
    strategy: 'jwt',
    maxAge: 12 * 60 * 60,
    updateAge: 2 * 60 * 60,
  },

  jwt: {
    maxAge: 12 * 60 * 60,
  },

  cookies: cookieConfig,

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = user.username;
        token.roleId = user.roleId;
        token.roleName = user.roleName;
        token.codigo = user.codigo;
        token.nombreCompleto = user.nombreCompleto;
        token.loginTime = Date.now();
        console.log(`✅ [JWT] Token creado para ${user.username} - ${user.roleName} (Role ID: ${user.roleId})`);
      }
      const tokenAge = Date.now() - (token.loginTime || 0);
      const maxAge = 12 * 60 * 60 * 1000;
      if (tokenAge > maxAge) {
        console.log(`⏰ [JWT] Token expirado para ${token.username}`);
        return null;
      }
      return token;
    },
    async session({ session, token }) {
      if (!token) return null;
      session.user = {
        id: token.id,
        email: token.username,
        name: token.nombreCompleto,
        username: token.username,
        roleId: token.roleId,
        roleName: token.roleName,
        codigo: token.codigo,
        nombreCompleto: token.nombreCompleto,
      };
      session.loginTime = token.loginTime;
      return session;
    },
    async signIn({ user }) {
      if (!user) {
        console.log("❌ [signIn] Usuario no encontrado");
        return false;
      }
      console.log(`👤 [signIn] Acceso autorizado para ${user.username} - ${user.roleName} (Role ID: ${user.roleId})`);
      return true;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },

  events: {
    async signOut(message) {
      console.log(`🚪 [signOut] ${message?.token?.roleName} desconectado: ${message?.token?.username}`);
    },
    async signIn({ user, isNewUser }) {
      console.log(`🔐 [signIn Event] Usuario conectado: ${user.username} - Nuevo: ${isNewUser}`);
    },
  },

  debug: process.env.NODE_ENV === 'development',
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
  url: authUrl,
};

export async function cleanup() {
  await prisma.$disconnect();
}
