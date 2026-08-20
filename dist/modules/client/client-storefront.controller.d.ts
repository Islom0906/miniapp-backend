import { ClientService } from './client.service';
import { RegisterClientDto } from './dto/register-client.dto';
import { LoginClientDto } from './dto/login-client.dto';
import { UpdateClientProfileDto } from './dto/update-client-profile.dto';
import { ChangeClientPasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/reset-password.dto';
export declare const CurrentClient: (...dataOrPipes: (string | import("@nestjs/common").PipeTransform<any, any> | import("@nestjs/common").Type<import("@nestjs/common").PipeTransform<any, any>>)[]) => ParameterDecorator;
export declare class ClientAuthStorefrontController {
    private readonly clientService;
    constructor(clientService: ClientService);
    register(dto: RegisterClientDto): Promise<{
        token: string;
        client: import("./schemas/client.schema").ClientDocument;
    }>;
    login(dto: LoginClientDto): Promise<{
        token: string;
        client: import("./schemas/client.schema").ClientDocument;
    }>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        success: boolean;
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        success: boolean;
        message: string;
    }>;
}
export declare class ClientProfileStorefrontController {
    private readonly clientService;
    constructor(clientService: ClientService);
    getProfile(clientId: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/client.schema").Client, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/client.schema").Client & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateProfile(clientId: string, dto: UpdateClientProfileDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/client.schema").Client, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/client.schema").Client & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    changePassword(clientId: string, dto: ChangeClientPasswordDto): Promise<{
        success: boolean;
        message: string;
    }>;
}
export declare class ClientFavoritesStorefrontController {
    private readonly clientService;
    constructor(clientService: ClientService);
    getFavorites(clientId: string): Promise<any[]>;
    toggleFavorite(clientId: string, productId: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/client.schema").Client, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/client.schema").Client & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
}
