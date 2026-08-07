import {ApiProperty} from "@nestjs/swagger";
import {IsString, MinLength} from "class-validator";

export class ChangePasswordDto {
    @IsString()
    @ApiProperty({description: 'Eski parol'})
    oldPassword: string;

    @IsString()
    @MinLength(6)
    @ApiProperty({description: 'Yangi parol (kamida 6 ta belgi)'})
    newPassword: string;
}