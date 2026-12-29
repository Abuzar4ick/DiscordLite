import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import discordLogo from "../assets/discord-logo.png";

interface FieldErrors {
  email?: string;
  password?: string;
}

const VALIDATION_ERROR_TIMEOUT_MS = 10_000;

const Login = () => {
  const navigate = useNavigate();
  const { isLoggingIn, error, login, clearError } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const validationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearValidationTimer = () => {
    if (validationTimerRef.current) {
      clearTimeout(validationTimerRef.current);
      validationTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearValidationTimer();
      clearError();
    };
  }, [clearError]);

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      errors.email = "Please enter a valid email address.";
    }

    if (!password) {
      errors.password = "Password is required.";
    }

    return errors;
  };

  const handleFieldChange = (field: keyof FieldErrors, value: string) => {
    if (error) {
      clearError();
    }

    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }

    if (field === "email") setEmail(value);
    if (field === "password") setPassword(value);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      clearValidationTimer();
      setFieldErrors(errors);
      validationTimerRef.current = setTimeout(() => {
        setFieldErrors({});
        validationTimerRef.current = null;
      }, VALIDATION_ERROR_TIMEOUT_MS);
      return;
    }

    clearValidationTimer();
    setFieldErrors({});
    const isLoggedIn = await login({
      email: email.trim(),
      password,
    });

    if (isLoggedIn) {
      navigate("/main");
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#1e1f22] px-4 py-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(88,101,242,0.38),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(71,82,196,0.32),transparent_45%)]"
      />

      <div className="card relative z-10 w-full max-w-120 border border-[#1e1f22] bg-[#313338] text-[#f2f3f5] shadow-2xl">
        <div className="card-body gap-5 p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <img
              src={discordLogo}
              alt="Discord"
              className="mb-3 h-16 w-16 object-contain"
            />
            <h1 className="text-2xl font-bold tracking-tight text-[#f2f3f5]">
              Welcome back!
            </h1>
            <p className="mt-1 text-sm text-[#b5bac1]">
              We&apos;re so excited to see you again!
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
            <fieldset className="fieldset">
              <legend className="fieldset-legend w-full text-xs font-bold tracking-wide uppercase text-[#b5bac1]">
                <span>
                  Email <span className="text-error">*</span>
                </span>
              </legend>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => handleFieldChange("email", e.target.value)}
                disabled={isLoggingIn}
                className={`input w-full border-none bg-[#1e1f22] text-[#f2f3f5] placeholder:text-[#80848e] focus:outline-2 focus:outline-[#5865f2] ${
                  fieldErrors.email ? "input-error outline-1 outline-error" : ""
                }`}
              />
              {fieldErrors.email && (
                <p className="fieldset-label text-xs font-medium text-error">
                  {fieldErrors.email}
                </p>
              )}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend w-full text-xs font-bold tracking-wide uppercase text-[#b5bac1]">
                <span>
                  Password <span className="text-error">*</span>
                </span>
              </legend>
              <label
                className={`input w-full border-none bg-[#1e1f22] text-[#f2f3f5] focus-within:outline-2 focus-within:outline-[#5865f2] ${
                  fieldErrors.password ? "input-error outline-1 outline-error" : ""
                }`}
              >
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => handleFieldChange("password", e.target.value)}
                  disabled={isLoggingIn}
                  className="grow placeholder:text-[#80848e]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="btn btn-ghost btn-xs text-[#b5bac1] hover:bg-transparent hover:text-white"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </label>
              {fieldErrors.password && (
                <p className="fieldset-label text-xs font-medium text-error">
                  {fieldErrors.password}
                </p>
              )}
            </fieldset>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="btn mt-2 w-full border-none bg-[#5865f2] font-medium text-white hover:bg-[#4752c4] disabled:bg-[#5865f2]/60 disabled:text-white/70"
            >
              {isLoggingIn ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Logging in...
                </>
              ) : (
                "Log In"
              )}
            </button>
          </form>

          <div className="text-sm text-[#949ba4]">
            Need an account?{" "}
            <Link
              to="/auth/signup"
              className="link link-hover font-medium text-[#00a8fc]"
            >
              Register
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
