import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

const ROLE_ROUTES: Record<string, string[]> = {
  admin: ['/dashboard/admin'],
  bendahara: ['/dashboard/bendahara'],
  asatidz: ['/dashboard/asatidz'],
  wali: ['/dashboard/wali'],
  owner: ['/dashboard/owner'],
}

export async function middleware(req: NextRequest) {
  let res = NextResponse.next()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return req.cookies.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          res.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: any) {
          res.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  const {
    data: { session },
  } = await supabase.auth.getSession()

  const path = req.nextUrl.pathname

  // Redirect ke login jika belum login
  if (path.startsWith('/dashboard') && !session) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  // Cek role
  if (session && path.startsWith('/dashboard')) {
    const { data: user } = await supabase
      .from('users')
      .select('role')
      .eq('id', session.user.id)
      .single()

    if (user) {
      const allowedPaths = ROLE_ROUTES[user.role] || []

      const hasAccess = allowedPaths.some((p) =>
        path.startsWith(p)
      )

      if (!hasAccess) {
        const redirectPath =
          ROLE_ROUTES[user.role]?.[0] || '/login'

        return NextResponse.redirect(
          new URL(redirectPath, req.url)
        )
      }
    }
  }

  return res
}

export const config = {
  matcher: ['/dashboard/:path*', '/login'],
}