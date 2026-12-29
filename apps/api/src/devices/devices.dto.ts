import { Equals, IsIn, IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class AddDeviceDto {
  @IsUUID()
  groupId!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name!: string;

  @IsIn(['android', 'ios', 'windows'])
  os!: 'android' | 'ios' | 'windows';

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  model!: string;

  @Equals(true)
  consent!: boolean;
}
