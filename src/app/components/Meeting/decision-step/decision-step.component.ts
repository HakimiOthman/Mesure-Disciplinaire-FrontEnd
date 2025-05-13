import { Component } from '@angular/core';
@Component({
  selector: 'app-decision-step',
  templateUrl: './decision-step.component.html',
  styleUrls: ['./decision-step.component.css']
})
export class DecisionStepComponent {
  selectedOptions: string[] = [];
  constructor(  ) { }

  ngOnInit() {
  }

  onCheckboxChange(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    if (inputElement.checked) {
      this.selectedOptions.push(inputElement.id);
    } else {
      const index = this.selectedOptions.indexOf(inputElement.id);
      if (index > -1) {
        this.selectedOptions.splice(index, 1);
      }
    }
    console.log("selected options : " , this.selectedOptions);
    
  }

}
