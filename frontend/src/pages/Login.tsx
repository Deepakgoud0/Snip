import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useAuth } from "../lib/auth";
import { ApiError } from "../lib/api";
import { AuthLayout, inputClass } from "../components/AuthLayout";

const schema = z.object({
  email: z.string().email("Enter a valid email."),
  password: z.string().min(1, "Enter your password."),
});
type FormValues = z.infer<typeof schema>;

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormValues) => {
    try {
      await login(data.email, data.password);
      toast.success("Welcome back.");
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Login failed.");
    }
  };

  return (
    <AuthLayout
      title="Log in"
      subtitle="Welcome back to Snip."
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="text-teal hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label className="block text-sm mb-1.5" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={`${inputClass} ${errors.email ? "border-coral" : "border-line dark:border-line-dark"}`}
            {...register("email")}
          />
          {errors.email && (
            <p className="text-coral text-xs mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-1.5" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className={`${inputClass} ${errors.password ? "border-coral" : "border-line dark:border-line-dark"}`}
            {...register("password")}
          />
          {errors.password && (
            <p className="text-coral text-xs mt-1">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-teal text-white py-2.5 font-medium hover:bg-teal-600 disabled:opacity-60 transition-colors"
        >
          {isSubmitting ? "Logging in…" : "Log in"}
        </button>
      </form>
    </AuthLayout>
  );
}
