export interface AddUser {
    cin: string;
    gender: string;
    last_Name: string;
    first_Name: string;
    address: string;
    tel: string;
    status: string;
    id: string;
    position: string;
    site: string;
    department: string;
    business_Unit: string;
    segment: string;
    local_Job_Title: string;
    hiring_Date: Date;
    supervisor: string | null;
    email: string | null;
    account_Status: string;
    password: string | null;
    role: string ; 
}