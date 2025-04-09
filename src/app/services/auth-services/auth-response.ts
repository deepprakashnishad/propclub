import {Role} from '../../models/role';
import {Permission} from '../../models/permission';

export class AuthResponse {
  name: string;
  id: string;
  mobile: string;
  email: string;
  status: string;
  token: string;
  role: Role;
  permissions: Array<Permission>;
  iprr: number;

  constructor(id: string, title: string, mobile: string, email: string,
    status: string, token: string, role: Role, permissions?: Array<Permission>) {
    this.id = id;
    this.name = title;
    this.email = email;
    this.mobile = mobile;
    this.status = status;
    this.token = token;
    this.role = role;
    this.permissions = permissions || [];
    this.iprr = 0;
  }

  addPermission(permission: Permission): void {
    this.permissions.push(permission);
  }
}
