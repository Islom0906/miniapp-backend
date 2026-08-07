import {ApiProperty, ApiPropertyOptional} from "@nestjs/swagger";
import {IsIn, IsOptional, IsString} from "class-validator";
import {IsEmail, IsNotEmpty} from "@nestjs/class-validator";
import {RoleUser} from "../../user/user.interface";

export class UpdateUserDto {
    @IsString()
    @IsOptional()
    @ApiPropertyOptional({description: 'User full name'})
    fullName?: string;

    @IsString()
    @IsEmail()
    @IsNotEmpty()
    @ApiProperty({description: 'Email', required: true})
    email: string

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({description: 'Username'})
    username?: string

    @IsString()
    @IsOptional()
    @IsIn(['SUPER_ADMIN', 'TENANT_ADMIN'], {message: "Role faqat 'SUPER_ADMIN' yoki 'TENANT_ADMIN' bo'lishi mumkin"})
    @ApiPropertyOptional({description: 'Roles', enum: ['SUPER_ADMIN', 'TENANT_ADMIN'], default: 'TENANT_ADMIN'})
    role?: RoleUser

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({description: 'Phone number'})
    phone?: string

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({description: 'Address'})
    address?: string

}