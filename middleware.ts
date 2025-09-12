// middleware.ts
import { withAuth } from "next-auth/middleware"

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      // Allow access to auth pages without authentication
      const publicPaths = [
        "/",
        "/auth/signin",
        "/auth/signout", 
        "/auth/error",
        "/auth/verify-request"
      ];
      
      const isPublicPath = publicPaths.some(path => 
        req.nextUrl.pathname === path || 
        req.nextUrl.pathname.startsWith(path)
      );
      
      // If it's a public path, allow access
      if (isPublicPath) {
        return true;
      }

      // If user is not logged in, redirect to signin
      if (!token) {
        return false;
      }

      // If user is logged in, allow access to all pages
      // Role-based access control should be handled within the pages/components
      return true;
    },
  },
  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout',
    error: '/auth/error',
    verifyRequest: '/auth/verify-request'
  }
});

export const config = {
  matcher: [
    "/dashboard",
    "/tournaments",
    "/history",
    "/create-tournament",
    "/manage-users",
    "/manage-tournaments",
    "/admin/:path*",
    "/p/:path*",
    "/apply-organizer"
  ],
};