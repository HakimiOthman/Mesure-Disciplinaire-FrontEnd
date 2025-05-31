import { Employee } from "./employee";
import { AddUser } from "./add-user";

export interface AddEmployeeWithAccountPayload {
  employeeData: Employee;
  userData?: AddUser;
}