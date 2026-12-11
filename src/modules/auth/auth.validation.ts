import { asObject, throwIfErrors, type TFieldErrors } from "../../utils/validation";
import type { ILoginPayload, ISignupPayload } from "./auth.interface";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Validate signup body
export const validateSignup = (body: unknown): ISignupPayload => {
  const { name, email, password, role = "contributor" } = asObject(body);
  const errors: TFieldErrors = {};

  if (typeof name !== "string" || !name.trim()) {
    errors.name = "Name is required";
  }
  if (typeof email !== "string" || !EMAIL_PATTERN.test(email.trim())) {
    errors.email = "A valid email is required";
  }
  if (typeof password !== "string" || password.length === 0) {
    errors.password = "Password is required";
  }
  if (role !== "contributor" && role !== "maintainer") {
    errors.role = "Role must be contributor or maintainer";
  }
  throwIfErrors(errors);

  return {
    name: (name as string).trim(),
    email: (email as string).trim().toLowerCase(),
    password: password as string,
    role: role as ISignupPayload["role"],
  };
};

// Validate login body
export const validateLogin = (body: unknown): ILoginPayload => {
  const { email, password } = asObject(body);
  const errors: TFieldErrors = {};

  if (typeof email !== "string" || !email.trim()) {
    errors.email = "Email is required";
  }
  if (typeof password !== "string" || password.length === 0) {
    errors.password = "Password is required";
  }
  throwIfErrors(errors);

  return {
    email: (email as string).trim().toLowerCase(),
    password: password as string,
  };
};
