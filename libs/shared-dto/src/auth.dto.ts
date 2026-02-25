import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'admin@cafe1.com OR admin_user',
    description: 'Email address or username',
  })
  @IsString()
  @MinLength(3)
  identifier: string;

  @ApiProperty({
    example: 'Admin@123',
    description: 'User password (min 6 characters)',
    minLength: 6,
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({
    example: 'cafe1',
    description: 'Tenant subdomain',
  })
  @IsString()
  @IsOptional()
  subdomain?: string;
}

export class RegisterDto {
  @ApiProperty({ example: 'John', description: 'First name' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Doe', description: 'Last name' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: 'john@example.com', description: 'Email address' })
  @IsEmail()
  email: string;

  @ApiProperty({ 
    example: 'password123', 
    description: 'Password (min 6 characters)',
    minLength: 6 
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ example: '+1234567890', description: 'Phone number' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'cafe1', description: 'Tenant subdomain' })
  @IsString()
  subdomain: string;
}

export class AuthResponse {
  @ApiProperty({ description: 'JWT access token' })
  accessToken: string;

  @ApiProperty({ description: 'JWT refresh token' })
  refreshToken: string;

  @ApiProperty({ description: 'User information' })
  user: any;
}