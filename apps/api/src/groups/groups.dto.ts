import { Equals, IsString, Length, MaxLength, MinLength } from 'class-validator';

export class CreateGroupDto {
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name!: string;
}

export class JoinGroupDto {
  @IsString()
  @Length(10, 10)
  code!: string;

  @Equals(true)
  consent!: boolean;
}
