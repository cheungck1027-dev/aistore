import { redirect } from 'next/navigation'

// Register is now integrated into the login page (tab switcher)
export default function RegisterPage({ params: { locale } }: { params: { locale: string } }) {
  redirect(`/${locale}/auth/login?tab=register`)
}
