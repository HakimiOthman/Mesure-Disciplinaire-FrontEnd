export interface AddUserAccount {
    employeeId: string;
    email: string;
    password: string;
    account_Status: string;
    role: string;
    first_Name: string;
    last_Name: string;
    position?: string;
    department?: string;
    site?: string;
    sendByEmail?: boolean;
}