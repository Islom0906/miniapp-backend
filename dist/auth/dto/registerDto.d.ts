import { RoleUser } from "../../user/user.interface";
export declare class RegisterDto {
    fullName?: string;
    email: string;
    username?: string;
    password: string;
    role?: RoleUser;
    phone?: string;
    address?: string;
}
