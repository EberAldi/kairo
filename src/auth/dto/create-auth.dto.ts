import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString } from "class-validator";

export class CreateAuthDto {

    @IsEmail()
    @ApiProperty({example:'juan@empresa.com'})
    email:string;

    @IsString()
    @ApiProperty({description:'contraseña del usuario'})
    password:string;
}
