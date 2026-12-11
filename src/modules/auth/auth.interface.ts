export type TUserRole = "contributor" | "maintainer";

// A users row as stored, password hash included. Never send this to a client.
export interface IUserRecord {
    id: number;
    name: string;
    email: string;
    password: string;
    role: TUserRole;
    created_at: Date;
    updated_at: Date;
}

// What the API returns for a user.
export type IUser = Omit<IUserRecord, "password">;

// POST /api/auth/signup body, after validation.
export interface ISignupPayload {
    name: string;
    email: string;
    password: string;
    role: TUserRole;
}

// POST /api/auth/login body, after validation.
export interface ILoginPayload {
    email: string;
    password: string;
}

export interface ILoginResponse {
    token: string;
    user: IUser;
}
