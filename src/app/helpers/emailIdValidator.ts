   
import { AbstractControl, ValidatorFn } from '@angular/forms';


/* create a customized Validator to implement the email or Id */  
export function ValidateEmailOrId(): ValidatorFn {
return (control: AbstractControl): { [key: string]: any } | null => {
    const value = control.value;
    const emailSuffixRegex = /@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const idPrefixRegex = /^te/i;
    var emailTest = emailSuffixRegex.test(value)
    var idTest = idPrefixRegex.test(value)
    if( value === null || value === undefined || value === "" ){
        return {"required" : true}
    }
    if(! emailTest && ! idTest){

        return {"correctAll" : true}
    }
    if(! emailTest && idTest){
        return {"correctEmail" : true}
    }
    if( emailTest && ! idTest){
        return {"correctId" : true}
    }
    console.log( null)
    return null;
    };  
    }

export function matchValidator(controlName: string, matchingControlName: string): ValidatorFn {
        return (abstractControl: AbstractControl) => {
            const control = abstractControl.get(controlName);
            const matchingControl = abstractControl.get(matchingControlName);
      
            if (matchingControl!.errors && !matchingControl!.errors?.['confirmedValidator']) {
                return null;
            }
      
            if (control!.value !== matchingControl!.value) {
              const error = { confirmedValidator: true };
              matchingControl!.setErrors(error);
              return error;
            } else {
              matchingControl!.setErrors(null);
              return null;
            }
        }
    }