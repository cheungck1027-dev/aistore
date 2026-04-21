import dynamic from 'next/dynamic'

// Skip SSR to avoid hydration mismatches from Supabase browser client
const LoginForm = dynamic(() => import('./LoginForm'), { ssr: false })

export default function LoginPage() {
  return <LoginForm />
}
