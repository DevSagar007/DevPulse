export const USER_ROLES = ["contributor", "maintainer"] as const;
export type TUserRole = (typeof USER_ROLES)[number];

// Full user row (has password, never send it)
export interface IUserRecord {
    id: number;
    name: string;
    email: string;
    password: string;
    role: TUserRole;
    created_at: Date;
    updated_at: Date;
}

// User without password
export type IUser = Omit<IUserRecord, "password">;

// Signup body
export interface ISignupPayload {
    name: string;
    email: string;
    password: string;
    role: TUserRole;
}

// Login body
export interface ILoginPayload {
    email: string;
    password: string;
}

export interface ILoginResponse {
    token: string;
    user: IUser;
}
