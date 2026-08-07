import { AuthService } from './auth.service';
import { RegisterDto } from './dto/registerDto';
import { LoginDto } from './dto/login.dto';
import { TokenDto } from './dto/token.dto';
import { UpdateUserDto } from './dto/updateUser.dto';
import { ChangePasswordDto } from './dto/changePassword.dto';
import { GetUsersQueryDto } from './dto/getUsersQuery.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        refresh: string;
        access: string;
        user: {
            _id: import("mongoose").Types.ObjectId;
            email: string;
            username: string;
            fullName: string;
            role: import("../user/user.interface").RoleUser;
            tenantId: import("mongoose").Types.ObjectId;
            phone: string;
            address: string;
        };
    }>;
    login(dto: LoginDto): Promise<{
        refresh: string;
        access: string;
        user: {
            _id: import("mongoose").Types.ObjectId;
            email: string;
            username: string;
            fullName: string;
            role: import("../user/user.interface").RoleUser;
            tenantId: import("mongoose").Types.ObjectId;
            phone: string;
            address: string;
        };
    }>;
    getNewToken(dto: TokenDto): Promise<{
        refresh: string;
        access: string;
        user: {
            _id: import("mongoose").Types.ObjectId;
            email: string;
            username: string;
            fullName: string;
            role: import("../user/user.interface").RoleUser;
            tenantId: import("mongoose").Types.ObjectId;
            phone: string;
            address: string;
        };
    }>;
    getAllUsers(query: GetUsersQueryDto): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("../user/user.model").User, {}, import("mongoose").DefaultSchemaOptions> & import("../user/user.model").User & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("../user/user.model").User, {}, import("mongoose").DefaultSchemaOptions> & import("../user/user.model").User & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        } & Required<{
            _id: import("mongoose").Types.ObjectId;
        }>)[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    getUserById(id: string): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("../user/user.model").User, {}, import("mongoose").DefaultSchemaOptions> & import("../user/user.model").User & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("../user/user.model").User, {}, import("mongoose").DefaultSchemaOptions> & import("../user/user.model").User & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    updateUser(id: string, dto: UpdateUserDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, import("../user/user.model").User, {}, import("mongoose").DefaultSchemaOptions> & import("../user/user.model").User & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, import("../user/user.model").User, {}, import("mongoose").DefaultSchemaOptions> & import("../user/user.model").User & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    changePassword(id: string, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
}
