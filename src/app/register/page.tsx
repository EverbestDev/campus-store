import { RegisterForm } from "@/features/auth/components/auth-form";
import { redirectIfLoggedIn } from "@/features/auth/current-user";

export const metadata = { title: "Create account" };

export default async function RegisterPage() {
  await redirectIfLoggedIn();
  return <RegisterForm />;
}
