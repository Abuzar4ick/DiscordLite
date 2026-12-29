import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import discordLogo from "../assets/discord-logo.png";

interface FieldErrors {
  email?: string;
  username?: string;
  password?: string;
}

const VALIDATION_ERROR_TIMEOUT_MS = 10_000;

const Signup = () => {
  const {
    isSigningUp,
    signupSuccessMessage,
    signupEmail,
    error,
    signup,
    clearError,
    resetSignupState,
  } = useAuthStore();

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const validationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // TODO: Explore how this func works
  const clearValidationTimer = () => {
    if (validationTimerRef.current) {
      clearTimeout(validationTimerRef.current);
      validationTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearValidationTimer();
      resetSignupState();
    };
  }, [resetSignupState]);

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    const trimmedEmail = email.trim();
    const trimmedUsername = username.trim();

    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      errors.email = "Please enter a valid email address.";
    }

    if (!trimmedUsername) {
      errors.username = "Username is required.";
    }

    if (password.length < 6) {
      errors.password = "Must be at least 6 characters long.";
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
    if (field === "username") setUsername(value);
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
    await signup({
      email: email.trim(),
      username: username.trim(),
      password,
    });
  };

  const handleUseDifferentEmail = () => {
    clearValidationTimer();
    setFieldErrors({});
    resetSignupState();
    setPassword("");
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#1e1f22] px-4 py-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(88,101,242,0.38),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(71,82,196,0.32),transparent_45%)]"
      />

      <div className="card relative z-10 w-full max-w-[480px] border border-[#1e1f22] bg-[#313338] text-[#f2f3f5] shadow-2xl">
        <div className="card-body gap-5 p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <img
              src={discordLogo}
              alt="Discord"
              className="mb-3 h-16 w-16 object-contain"
            />
            <h1 className="text-2xl font-bold tracking-tight text-[#f2f3f5]">
              Create an account
            </h1>
            <p className="mt-1 text-sm text-[#b5bac1]">
              We&apos;re so excited to see you join!
            </p>
          </div>

          {signupSuccessMessage ? (
            <div className="flex flex-col gap-4">
              <div role="alert" className="alert alert-success text-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div>
                  <p className="font-semibold">{signupSuccessMessage}</p>
                  {signupEmail && (
                    <p className="text-xs opacity-90">
                      Check your inbox at{" "}
                      <span className="font-medium">{signupEmail}</span> to
                      verify your account.
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleUseDifferentEmail}
                className="btn btn-ghost btn-sm text-[#b5bac1] hover:bg-[#3f4147] hover:text-white"
              >
                Use a different email
              </button>
            </div>
          ) : (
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
                  disabled={isSigningUp}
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
                    Username <span className="text-error">*</span>
                  </span>
                </legend>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="cool_user"
                  value={username}
                  onChange={(e) => handleFieldChange("username", e.target.value)}
                  disabled={isSigningUp}
                  className={`input w-full border-none bg-[#1e1f22] text-[#f2f3f5] placeholder:text-[#80848e] focus:outline-2 focus:outline-[#5865f2] ${
                    fieldErrors.username ? "input-error outline-1 outline-error" : ""
                  }`}
                />
                {fieldErrors.username && (
                  <p className="fieldset-label text-xs font-medium text-error">
                    {fieldErrors.username}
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
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => handleFieldChange("password", e.target.value)}
                    disabled={isSigningUp}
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
                disabled={isSigningUp}
                className="btn mt-2 w-full border-none bg-[#5865f2] font-medium text-white hover:bg-[#4752c4] disabled:bg-[#5865f2]/60 disabled:text-white/70"
              >
                {isSigningUp ? (
                  <>
                    <span className="loading loading-spinner loading-sm" />
                    Creating account...
                  </>
                ) : (
                  "Continue"
                )}
              </button>

              <p className="mt-1 text-xs text-[#949ba4]">
                By registering, you agree to receive a verification email to
                activate your account.
              </p>
            </form>
          )}

          <div className="text-sm text-[#949ba4]">
            Already have an account?{" "}
            <Link
              to="/auth/login"
              className="link link-hover font-medium text-[#00a8fc]"
            >
              Log In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
