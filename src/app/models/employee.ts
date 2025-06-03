export interface Employee {
    id: string;
    cin: string;
    gender: string;
    last_Name: string;
    first_Name: string;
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
    birth_Date:Date;
    status: string;
    Deleted: boolean;
    supervisor: Employee;
    supervisorId : string ; 
    // contract_Type: string;
    withAccount: boolean;
    Updated_At : Date;
}