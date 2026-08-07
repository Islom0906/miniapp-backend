import {ApiProperty} from "@nestjs/swagger";
import {IsOptional, IsNumberString, IsString} from "class-validator";

export class GetUsersQueryDto {
    @ApiProperty({example: '1', description: 'Sahifa raqami', required: false})
    @IsNumberString()
    @IsOptional()
    page?: string;

    @ApiProperty({example: '10', description: 'Har sahifada nechta element', required: false})
    @IsNumberString()
    @IsOptional()
    limit?: string;

    @ApiProperty({example: 'Islom', description: 'Ism yoki familiya bo\'yicha qidirish', required: false})
    @IsString()
    @IsOptional()
    search?: string;
}