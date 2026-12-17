import { LoginForm } from "@/features/auth/components/auth-form";
import { redirectIfLoggedIn } from "@/features/auth/current-user";

export const metadata = { title: "Log in" };

export default async function LoginPage() {
  await redirectIfLoggedIn();
  return <LoginForm />;
}
