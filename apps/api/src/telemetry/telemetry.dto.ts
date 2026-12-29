import { IsBoolean, IsInt, IsNumber, Max, Min } from 'class-validator';

export class TelemetryDto {
  @IsNumber() @Min(-90) @Max(90)
  latitude!: number;

  @IsNumber() @Min(-180) @Max(180)
  longitude!: number;

  @IsNumber() @Min(0)
  accuracy!: number;

  @IsInt() @Min(0) @Max(100)
  battery!: number;

  @IsBoolean()
  charging!: boolean;
}
