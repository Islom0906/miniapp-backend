import {IsNotEmpty, IsString, MinLength, IsOptional} from "@nestjs/class-validator";
import {ApiProperty, ApiPropertyOptional} from "@nestjs/swagger";

export class LoginDto{
    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        description:'Email',
    })
    email?: string

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({
        description:'Username',
    })
    username?: string

    @IsString()
    @MinLength(6)
    @ApiProperty({
        description:'Password',
        required:true
    })
    password:string
}