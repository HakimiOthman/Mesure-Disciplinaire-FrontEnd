import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable, Subject, combineLatest, of } from 'rxjs';
import { map, takeUntil, catchError, finalize } from 'rxjs/operators';
import { SanctionService } from 'src/app/services/sanction.service';
import { GlobalDataService } from 'src/app/services/global-data.service';

// Define interfaces for better type safety
interface SanctionData {
  sanctionId: number;
  employeeId: string;
}

interface AttachmentFile {
  path: string;
  type: 'img' | 'video' | 'pdf' | 'doc' | 'xls' | 'other';
}

interface MarkerInfo {
  icon: string;
  color: string;
}

interface SanctionStats {
  validated: number;
  cancelled: number;
  pending: number;
}

interface SanctionStatus {
  status: boolean | null;
  date: string;
  note?: string;
  validator?: any;
  sanctionId: number;
  sanctionTitle: string;
  description?: string;
}

@Component({
  selector: 'app-hr-sanction-details',
  templateUrl: './hr-sanction-details.component.html',
  styleUrls: ['./hr-sanction-details.component.css']
})
export class HrSanctionDetailsComponent implements OnInit, OnDestroy {
  // Properties with proper typing
  sanction: any = null;
  employeeSanctions: any[] = [];
  attachments: AttachmentFile[] = [];
  allStatuses: SanctionStatus[] = [];
  
  // Configuration
  readonly baseUrl: string = 'https://localhost:7155/';
  
  // Loading states
  isLoadingSanction = false;
  isLoadingEmployeeSanctions = false;
  
  // Component state
  private id?: number;
  private employeeId?: string;
  private destroy$ = new Subject<void>();

  // File type mapping for better maintainability
  private readonly fileTypeMap: Record<string, AttachmentFile['type']> = {
    '.mp4': 'video',
    '.pdf': 'pdf',
    '.doc': 'doc',
    '.docx': 'doc',
    '.xls': 'xls',
    '.xlsx': 'xls',
    '.csv': 'xls',
    '.jpg': 'img',
    '.png': 'img',
    '.jpeg': 'img',
    '.gif': 'img'
  };

  // Status marker configuration
  private readonly statusMarkers: Record<string, MarkerInfo> = {
    'true': { icon: 'ti ti-check', color: '#28b463' },
    'false': { icon: 'ti ti-x', color: '#f44336' },
    'null': { icon: 'ti ti-line-dashed', color: '#ffc107' }
  };

  constructor(
    private route: ActivatedRoute,
    private sanctionService: SanctionService,
    private globalDataService: GlobalDataService
  ) {}

  ngOnInit(): void {
    this.initializeComponent();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeComponent(): void {
    this.extractSanctionData()
      .pipe(
        takeUntil(this.destroy$),
        catchError(error => {
          console.error('Error extracting sanction data:', error);
          return of({ sanctionId: 0, employeeId: '' });
        })
      )
      .subscribe(data => {
        this.id = data.sanctionId;
        this.employeeId = data.employeeId;
        
        if (this.id && this.employeeId) {
          this.loadComponentData();
        }
      });
  }

  private loadComponentData(): void {
    if (!this.id || !this.employeeId) return;

    // Load both sanctions and employee sanctions in parallel
    combineLatest([
      this.loadSanction(this.id),
      this.getSanctionsByEmployeeId(this.employeeId)
    ])
    .pipe(
      takeUntil(this.destroy$),
      finalize(() => {
        this.isLoadingSanction = false;
        this.isLoadingEmployeeSanctions = false;
      })
    )
    .subscribe({
      next: ([sanction, employeeSanctions]) => {
        this.sanction = sanction;
        this.employeeSanctions = employeeSanctions;
        this.processAttachments();
        this.processAllStatuses();
      },
      error: error => {
        console.error('Error loading component data:', error);
      }
    });
  }

  private extractSanctionData(): Observable<SanctionData> {
    return this.globalDataService.currentData.pipe(
      map((data: any) => ({
        sanctionId: data?.sanctionId || 0,
        employeeId: data?.employeeId || ''
      }))
    );
  }

  private loadSanction(id: number): Observable<any> {
    this.isLoadingSanction = true;
    return this.sanctionService.getSanctionRequestById(id).pipe(
      catchError(error => {
        console.error('Error loading sanction:', error);
        return of(null);
      })
    );
  }

  private getSanctionsByEmployeeId(employeeId: string): Observable<any[]> {
    this.isLoadingEmployeeSanctions = true;
    return this.sanctionService.getSanctionsByEmployeeId(employeeId).pipe(
      catchError(error => {
        console.error('Error fetching sanctions for employee:', error);
        return of([]);
      })
    );
  }

  private processAttachments(): void {
    if (!this.sanction?.attachments) {
      this.attachments = [];
      return;
    }

    this.attachments = this.sanction.attachments
      .split('||')
      .filter((path: string) => path.trim() !== '')
      .map((path: string) => ({
        path: path.trim(),
        type: this.determineFileType(path)
      }));
  }

  private determineFileType(filePath: string): AttachmentFile['type'] {
    const extension = this.getFileExtension(filePath);
    return this.fileTypeMap[extension] || 'other';
  }

  private getFileExtension(filePath: string): string {
    const lastDotIndex = filePath.lastIndexOf('.');
    return lastDotIndex !== -1 ? filePath.substring(lastDotIndex).toLowerCase() : '';
  }

  private processAllStatuses(): void {
    this.allStatuses = this.employeeSanctions
      .map(sanction => ({
        status: this.determineSanctionStatus(sanction.validate, sanction.isCancelled),
        date: sanction.request_Date || sanction.createdAt || new Date().toISOString(),
        sanctionId: sanction.id,
        sanctionTitle: sanction.fault?.title || 'Sanction',
        description: sanction.description,
        validator: sanction.requester // or whatever field contains the person who handled it
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Sort by newest first
  }

  private determineSanctionStatus(validate: boolean, isCancelled: boolean): boolean | null {
    if (validate && !isCancelled) {
      return true; // Validated
    } else if (!validate && isCancelled) {
      return false; // Cancelled/Refused
    } else {
      return null; // Pending
    }
  }

  // Public methods for template
  getMarkerInfo(status: boolean | null): MarkerInfo {
    const key = status === null ? 'null' : status.toString();
    return this.statusMarkers[key] || this.statusMarkers['null'];
  }

  getSanctionStats(sanctions: any[]): SanctionStats {
    return sanctions.reduce((stats, sanction) => {
      if (sanction.validate && !sanction.isCancelled) {
        stats.validated++;
      } else if (!sanction.validate && sanction.isCancelled) {
        stats.cancelled++;
      } else {
        stats.pending++;
      }
      return stats;
    }, { validated: 0, cancelled: 0, pending: 0 });
  }

  getFullImageUrl(path: string): string {
    return `${this.baseUrl}${path}`;
  }

  getDefaultProfileImage(): string {
    return `${this.baseUrl}Profiles/user-1.jpg`;
  }

  // Utility methods
  hasAttachments(): boolean {
    return this.attachments.length > 0;
  }

  hasStatuses(): boolean {
    return this.allStatuses.length > 0;
  }

  isLoading(): boolean {
    return this.isLoadingSanction || this.isLoadingEmployeeSanctions;
  }
}