export declare class ForgotPasswordDto {
    tenantId: string;
    phone: string;
}
export declare class ResetPasswordDto {
    tenantId: string;
    phone: string;
    code: string;
    newPassword: string;
}
