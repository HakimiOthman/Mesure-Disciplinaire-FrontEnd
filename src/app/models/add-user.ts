import { Employee } from "./employee";

export interface AddUser {
    id: string;
    cin: string;
    last_Name: string;
    first_Name: string;
    EmployeeId: string
    email: string;
    password: string;
    // supervisor: AddUser;
    supervisorId: string;
    // contract_Type: string;
    account_Status: string;
    role: string;
    photo: File | null;
    creation_date: Date | null;
    Deleted: boolean;
    
}