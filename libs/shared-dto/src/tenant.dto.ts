import { ApiProperty, ApiPropertyOptional, PartialType  } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional, IsUrl, IsJSON, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class TenantFeaturesDto {
  @ApiPropertyOptional({ default: true })
  @IsOptional()
  enableMultiBranch?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  enableOnlineOrders?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  enableKitchenDisplay?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  enableLoyaltyProgram?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  enableDelivery?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  enableTakeaway?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  enableDineIn?: boolean;
}

export class CreateTenantDto {
  @ApiProperty({ example: 'Cafe One' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'cafe1' })
  @IsString()
  subdomain: string;

  @ApiPropertyOptional({ example: 'https://cafe1.com/logo.png' })
  @IsOptional()
  @IsUrl()
  logo?: string;

  @ApiPropertyOptional({ example: '123 Main St, Dhaka' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: '+880123456789' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'info@cafe1.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'https://cafe1.com' })
  @IsOptional()
  @IsUrl()
  website?: string;

  @ApiPropertyOptional({ example: '123456789' })
  @IsOptional()
  @IsString()
  taxId?: string;

  @ApiPropertyOptional({ example: 'Asia/Dhaka', default: 'Asia/Dhaka' })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiPropertyOptional({ example: 'BDT', default: 'BDT' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ example: 'DD/MM/YYYY', default: 'DD/MM/YYYY' })
  @IsOptional()
  @IsString()
  dateFormat?: string;

  @ApiPropertyOptional({ type: TenantFeaturesDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => TenantFeaturesDto)
  features?: TenantFeaturesDto;
}

export class UpdateTenantDto extends PartialType(CreateTenantDto) {}
export class UpdateTenantFeaturesDto {
  @ApiPropertyOptional()
  enableMultiBranch?: boolean;

  @ApiPropertyOptional()
  enableOnlineOrders?: boolean;

  @ApiPropertyOptional()
  enableKitchenDisplay?: boolean;

  @ApiPropertyOptional()
  enableLoyaltyProgram?: boolean;

  @ApiPropertyOptional()
  enableDelivery?: boolean;

  @ApiPropertyOptional()
  enableTakeaway?: boolean;

  @ApiPropertyOptional()
  enableDineIn?: boolean;
}