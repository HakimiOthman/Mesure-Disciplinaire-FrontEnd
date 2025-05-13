import { Component } from '@angular/core';
import { SanctionService } from 'src/app/services/sanction.service';
import { ActivatedRoute } from '@angular/router';
import { GlobalDataService } from 'src/app/services/global-data.service';
import { Observable, map } from 'rxjs';

@Component({ 
  selector: 'app-hr-sanction-details',
  templateUrl: './hr-sanction-details.component.html',
  styleUrls: ['./hr-sanction-details.component.css']
})
export class HrSanctionDetailsComponent {

  sanction: any;
  products: any = ['test', 'test2', 'test3'];
  baseUrl : string = 'https://localhost:7155/';
  id?: number;
  attachments: any[] = [];


  constructor(private route: ActivatedRoute, private sanctionService: SanctionService, private globalDataService: GlobalDataService) { 
    
    }
    ngOnInit() { 
      this.extractId().subscribe((id: number) => {
        this.id = id;
        this.loadSanction(this.id);
      });
     
    }

    extractId():  Observable<number>  {
      return this.globalDataService.currentData.pipe(
        map((data: any) => data.sanctionId || 0) 
      );
    } 

    loadSanction(id: number) {
      this.sanctionService.getSanctionRequestById(id).subscribe((sanctionDetails: any) => {
        this.sanction = sanctionDetails;
        this.attachments = sanctionDetails.attachments.split('||')
        .filter((path: string) => path.trim() !== "")
        .map((path: string) => {
          var fileType = path.endsWith('.mp4') ? 'video' : 'img';
          if ( path.endsWith('.mp4') ) {
            fileType = 'video';
          }else if ( path.endsWith('.pdf') ) {
            fileType = 'pdf';
          }else if ( path.endsWith('.doc') || path.endsWith('.docx') ) {
            fileType = 'doc';
          }else if ( path.endsWith('.xls') || path.endsWith('.xlsx') || path.endsWith('.csv') ) {
            fileType = 'xls';
          }else if ( path.endsWith('.jpg') || path.endsWith('.png') || path.endsWith('.jpeg') || path.endsWith('.gif') ) {
            fileType = 'img';
          }else {
            fileType = 'other';
          }
          return { path, type: fileType };
        });
        //console.log("this is it Baby " , this.sanction)
      });
    }

    // customize markers by status : 
    getMarkerInfo(status: any) : { icon: string, color: string } {
      switch (status) {
        case true:
          return { icon : 'ti ti-check', color : '#28b463' };
        case false:
          return { icon : 'ti ti-x', color : '#f44336' };
        default : 
          return { icon : 'ti ti-line-dashed', color : '#ffc107' };
      }
    }
    
    getStatistics(statuses : any[]): { missed: number, accepted: number, refused: number } {
      const m = statuses.filter(item => item.status === null).length;
      const a = statuses.filter(item => item.status === true).length;
      const r = statuses.filter(item => item.status === false).length;
      return { missed: m, accepted: a, refused: r }
    }
  }
