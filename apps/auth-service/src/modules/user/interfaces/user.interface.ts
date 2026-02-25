export interface IUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  tenantId: string;
  branchId?: string;
}

export interface IUserResponse {
  id: string;
  email: string;
  fullName: string;
  role: string;
}