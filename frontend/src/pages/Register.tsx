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
  password: z.string().min(8, "Use at least 8 characters."),
});
type FormValues = z.infer<typeof schema>;

export function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormValues) => {
    try {
      await registerUser(data.email, data.password);
      toast.success("Account created.");
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Sign up failed.");
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start shortening and tracking links."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="text-teal hover:underline">
            Log in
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
            autoComplete="new-password"
            className={`${inputClass} ${errors.password ? "border-coral" : "border-line dark:border-line-dark"}`}
            {...register("password")}
          />
          {errors.password ? (
            <p className="text-coral text-xs mt-1">{errors.password.message}</p>
          ) : (
            <p className="text-slate text-xs mt-1">At least 8 characters.</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-teal text-white py-2.5 font-medium hover:bg-teal-600 disabled:opacity-60 transition-colors"
        >
          {isSubmitting ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
