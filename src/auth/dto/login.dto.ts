import {IsNotEmpty, IsString, MinLength} from "@nestjs/class-validator";
import {ApiProperty} from "@nestjs/swagger";

export class LoginDto{
    @IsString()
    @IsNotEmpty()
    @ApiProperty({
        description:'Email yoki Username',
        required:true

    })
    email:string

    @IsString()
    @MinLength(6)
    @ApiProperty({
        description:'Password',
        required:true
    })
    password:string
}