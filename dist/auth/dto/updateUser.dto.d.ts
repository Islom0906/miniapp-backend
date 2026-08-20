import { RoleUser } from "../../user/user.interface";
export declare class UpdateUserDto {
    fullName?: string;
    email: string;
    username?: string;
    role?: RoleUser;
    phone?: string;
    address?: string;
}
