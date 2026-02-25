export class CreateBranchDto {
  name: string;
  code: string;
  address?: string;
  phone?: string;
  email?: string;
}

export class UpdateBranchDto {
  name?: string;
  address?: string;
  phone?: string;
  email?: string;
  isActive?: boolean;
}