import { Model } from 'mongoose';
import { User, UserDocument } from '../user/user.model';
import { TenantDocument } from '../modules/tenant/schemas/tenant.schema';
import { RegisterDto } from './dto/registerDto';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { TokenDto } from './dto/token.dto';
import { UpdateUserDto } from './dto/updateUser.dto';
import { ChangePasswordDto } from './dto/changePassword.dto';
import { GetUsersQueryDto } from './dto/getUsersQuery.dto';
export declare class AuthService {
    private userModel;
    private tenantModel;
    private readonly jwtService;
    constructor(userModel: Model<UserDocument>, tenantModel: Model<TenantDocument>, jwtService: JwtService);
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
    getNewToken({ refresh }: TokenDto): Promise<{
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
    isExistUser(email: string): Promise<UserDocument>;
    findUserByEmailOrUsername(emailOrUsername: string): Promise<UserDocument>;
    issueTokenPair(userId: string, role: string, tenantId: string | null): Promise<{
        refresh: string;
        access: string;
    }>;
    getUserField(user: UserDocument): {
        _id: import("mongoose").Types.ObjectId;
        email: string;
        username: string;
        fullName: string;
        role: import("../user/user.interface").RoleUser;
        tenantId: import("mongoose").Types.ObjectId;
        phone: string;
        address: string;
    };
    getAllUsers(query: GetUsersQueryDto): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, User, {}, import("mongoose").DefaultSchemaOptions> & User & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, User, {}, import("mongoose").DefaultSchemaOptions> & User & {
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
    getUserById(id: string): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, User, {}, import("mongoose").DefaultSchemaOptions> & User & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, User, {}, import("mongoose").DefaultSchemaOptions> & User & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    updateUser(userId: string, dto: UpdateUserDto): Promise<import("mongoose").Document<unknown, {}, import("mongoose").Document<unknown, {}, User, {}, import("mongoose").DefaultSchemaOptions> & User & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").Document<unknown, {}, User, {}, import("mongoose").DefaultSchemaOptions> & User & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    changePassword(userId: string, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
}
