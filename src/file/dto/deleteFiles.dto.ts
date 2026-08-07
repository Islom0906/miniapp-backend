import {ApiProperty} from "@nestjs/swagger";
import {IsArray, IsString} from "class-validator";

export class DeleteFilesDto {
    @ApiProperty({
        description: 'Media yuklash',
        format: 'array',
    })
    @IsArray()
    @IsString({each: true})
    ids: Array<string>
}