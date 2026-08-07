import { UserDocument } from "./user.model";
export type RoleUser = 'SUPER_ADMIN' | 'TENANT_ADMIN';
export type UserTypeData = keyof UserDocument;
