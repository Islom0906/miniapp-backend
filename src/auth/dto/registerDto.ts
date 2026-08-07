import {IsEmail, IsNotEmpty, IsString, MinLength, IsOptional} from "@nestjs/class-validator";
import {ApiProperty, ApiPropertyOptional} from "@nestjs/swagger";
import {RoleUser} from "../../user/user.interface";
import {IsIn} from "class-validator";

export class RegisterDto {
    @IsString()
    @IsOptional()
    @ApiPropertyOptional({description: 'User full name'})
    fullName?: string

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
    @MinLength(6)
    @ApiProperty({description: 'Password', required: true})
    password: string

    @IsString()
    @IsOptional()
    @IsIn(['SUPER_ADMIN', 'TENANT_ADMIN'], {message: "Role faqat 'SUPER_ADMIN' yoki 'TENANT_ADMIN' bo'lishi mumkin"})
    @ApiPropertyOptional({description: 'Roles', enum: ['SUPER_ADMIN', 'TENANT_ADMIN'], default: 'TENANT_ADMIN'})
    role?: RoleUser

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({description: 'Phone number (dealer uchun)'})
    phone?: string

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({description: 'Address (dealer uchun)'})
    address?: string
}