import { Employee } from "./employee";

export interface AddUser {
   id: string;
    cin: string;
    gender: string;
    last_Name: string;
    first_Name: string;
    birth_date: Date;
    address: string;
    tel: string;
    position: string;
    site: string;
    department: string;
    business_Unit: string;
    segment: string;
    local_Job_Title: string;
    hiring_Date: Date;
    email: string;
    password: string;
    status: string;
    // supervisor: AddUser;
    supervisorId : string ; 
    // contract_Type: string;
    account_status: string;
    role: string;
    photo: File;
    creation_date: Date;
}