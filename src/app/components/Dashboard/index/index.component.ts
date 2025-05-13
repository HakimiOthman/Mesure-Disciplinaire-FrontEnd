import { ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexXAxis,
  ApexDataLabels,
  ApexStroke,
  ApexResponsive,
  ApexTitleSubtitle,
  ApexFill,
  ApexNonAxisChartSeries,
  ApexLegend,
  ApexPlotOptions
} from "ng-apexcharts";
import { StatisticsService } from 'src/app/services/statistics.service';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  dataLabels?: ApexDataLabels; 
  labels: any;
  title: ApexTitleSubtitle;
  stroke: ApexStroke;
  fill: ApexFill;
  responsive?: ApexResponsive[];
  colors: string[];
  plotOptions?: ApexPlotOptions;
};
export type Chart2Options = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  responsive: ApexResponsive[];
  colors: string[];
  labels: string[];
  legend: ApexLegend;
  title: ApexTitleSubtitle;
};

@Component({
  selector: 'app-index',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css']
})
export class IndexComponent {
  @ViewChild("chart") chart!: ChartComponent;
  @ViewChild('chart3') chart3!: ChartComponent;
  public chartOptions: ChartOptions;  
  public chart3Options: ChartOptions;  
  public chart2Options: Chart2Options;
  public dailyRequests: any;
  dates!: Date[];
  date: Date = new Date( new Date().getFullYear(), 0, 1);
  bus!: any[];
  selectedBus!: any[];

  totals! : {
    totalSanctionRequests : number,
    totalEmployees: number,
    avgDecisionTime: number
  }
  constructor( private statisticsService: StatisticsService ,  private cdr: ChangeDetectorRef ) {

    this.setInitialDate();
    this.bus = [
      {name: 'Business Unite I', code: 'BU1'},
      {name: 'Business Unite II', code: 'BU2'}
  ];

  this.chartOptions = {
    series: [
    ],
    chart: {
      height: 350,
      type: "line"
    },
    stroke: {
      curve: 'smooth',
    },
    colors: [ '#fd7e14', '#775DCC', '#17a2b8'],
    title: {
      text: 'de 15/10/2023 à 25/11/2023',
    },
    xaxis: {
      categories: [] 
    },
    labels: [], 
    fill: {
      type: 'solid' 
    }
  };
  
  this.chart2Options =  {
    series: [44, 55, 41], 
    chart: {
      type: 'donut', 
      // width: 500, 
      // height: 500, 
    },
    labels: ['Validé', 'Refusé', 'En attente'], 
    colors: ['#28a745', '#ff4560', '#FEB019'],
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 400
          },
          legend: {
            position: 'bottom'
          }
        }
      }
    ],
    legend: {
      position: 'top', 
      horizontalAlign: 'center', 
      offsetY: 10, 
    },
    title: {
    }
  };

  this.chart3Options = {
    series: [
      {
        name: "Avertissement",
        data: [],
      },
      {
        name: "Blame",
        data: [],
      },
      {
        name: "Map",
        data: [],
      },
      {
        name: "Licenciement",
        data: [],
      },
    ],
    chart: {
      type: "bar",
      height: 350,
      stacked: true,
      toolbar: {
        show: true,
      },
      zoom: {
        enabled: true,
      },
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          legend: {
            position: "bottom",
            offsetX: -10,
            offsetY: 0,
          },
        },
      },
    ],
    plotOptions: {
      bar: {
        horizontal: false,
      },
    },
    xaxis: {
      type: "category",
      categories:  ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    },
    fill: {
      opacity: 1,
    },
    stroke: {
      width: 1,
      colors: ["#fff"],
    },
    colors: ["#008FFB", "#00E396", "#FEB019", "#FF4560"],
    labels: [], 
    title: {
      text: "Stacked Bar Chart Example", 
    },
  };
  
}

  ngOnInit() {
    this.statisticsService.getStatistics().subscribe((data: any) => {
      this.totals = data;
      //console.log("total  ", data);
    });
    this.getDailyRequestsPerPeriod();
    this.getTotalRequestByStatuses();
    this.getMonthlyDecisionCountsByStatus(2024);
  }

  getDailyRequestsPerPeriod() {
    this.chartOptions.series = this.chartOptions.series.filter( s => s.name != 'Requests');
    this.statisticsService.getDailyRequests(this.dates[0], this.dates[1]).subscribe(
      (data: any) => {
        const dates_: string[] = [];
        const seriesData: number[] = [];
        this.dailyRequests = data;
        console.log("=================> data : ",seriesData);
        let currentDate = new Date(this.dates[0]);
        while (currentDate <= this.dates[1]) {
          const dateStr = this.getDate(currentDate);
          const dailyRequests = this.dailyRequests.find((item: any) => this.getDate(item.date) == dateStr);
          seriesData.push(dailyRequests ? dailyRequests.requestNumber : 0);
          dates_.push(this.formatDate(currentDate));
          currentDate.setDate(currentDate.getDate() + 1);
        }

        this.chartOptions.xaxis.categories = dates_;

        this.updateSeriesData('Requests', seriesData);

      },
      (error: any) => {
        console.error('Error fetching daily requests:', error);
      }
    );
  }


  getDate(date: any) {
    date = new Date(date);
    date.toLocaleDateString('en-GB');
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Months are zero-indexed
    const year = date.getFullYear();
    
    return `${day}/${month}/${year}`;
  }

  formatDate(date: Date): string {
    const options: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'short'
    };
    return date.toLocaleDateString('en-GB', options); // 'en-GB' gives "1 Jan" format
  }

  setInitialDate() {
    const today = new Date();
    const endDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1); 
    const startDate = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate() - 1); 
    startDate.setDate(startDate.getDate() - (startDate.getDate() - 1));
    this.dates = [startDate, endDate];
  }

  onDateSelect(event: any) {
    console.log("select date ")
    if (this.dates) {
      if (this.dates.length > 2) {
        this.dates.pop();
      }
      
      if( this.dates[0] && this.dates[1] )
      {
        this.getDailyRequestsPerPeriod();
        if(this.selectedBus){
          this.getRequestByPeriodPerBU();
        }
      }
    }
  }
  onYearSelect( event: any){
    const year = new Date( event ).getFullYear();
    this.getMonthlyDecisionCountsByStatus(year);
  }
  onBusSelect(event: any) {
    console.log('first')
    if (this.selectedBus) {
      this.getRequestByPeriodPerBU();
    }
  }

  getRequestByPeriodPerBU(){
    this.bus.forEach( bu => {
      this.chartOptions.series = this.chartOptions.series.filter( s => s.name != bu.name);
    });
    const bus = this.selectedBus.map( bu => bu.name )
    this.statisticsService.getDailyRequestsByBU(this.dates[0], this.dates[1], bus).subscribe(
      (data: { [key: string]: { date: string; requestNumber: number }[] }) => {
        //console.log("==========> Data : ", data)
        for (const [bu, requests] of Object.entries(data)) {
          if (Array.isArray(requests)) {
            const dates_: string[] = [];
            const seriesData: number[] = [];
            //console.log("=================> data : ",seriesData);
            let currentDate = new Date(this.dates[0]);
            while (currentDate <= this.dates[1]) {
              const dateStr = this.getDate(currentDate);
              const dailyRequests = requests.find((item: any) => this.getDate(item.date) == dateStr);
              seriesData.push(dailyRequests ? dailyRequests.requestNumber : 0);
              dates_.push(this.formatDate(currentDate));
              currentDate.setDate(currentDate.getDate() + 1);
            }
              //console.log("====>", seriesData)
              this.updateSeriesData(bu, seriesData);

           
          }}
      },
      (error: any) => {
        console.error('Error fetching data:', error);
      }
    );
        
  }


  updateSeriesData(seriesName: string, newData: number[]): void {
    const series = this.chartOptions.series.find(s => s.name === seriesName);
  
    if (series) {
      series.data = newData;
    } else {
      this.chartOptions.series = [
        ...this.chartOptions.series ,
        {
          name: seriesName,
          data: newData
      }];

    }
  }

  setDates( dates: Date[]){
    const dates_: string[] = [];
    let currentDate = new Date(dates[0]);
    while (currentDate <= dates[1]) {
      const dateStr = this.getDate(currentDate);
      dates_.push(this.formatDate(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    this.chartOptions.xaxis.categories = dates_;
  }

  getTotalRequestByStatuses(){
    this.statisticsService.getTotalRequestByStatuses().subscribe((data: any) => {
      console.log("total  ", Object.values(data) );
      this.chart2Options.series = Object.values(data);
    }, (error: any) => {
      console.error('Error fetching data:', error);
    });
  }

  getMonthlyDecisionCountsByStatus(year: number){
    let averData : number[] = [];
    let blameData : number[] = [];
    let mapData : number[] = [];
    let licData : number[] = [];
    
    this.statisticsService.getMonthlyDecisionCountsByStatus(year).subscribe((data: any) => {
    console.log("reuslt : ", data )
    data.forEach((month : any , index : number ) => {

        let b0 = month.avertissement ? month.avertissement : 0;
        let b1 = month.blame1 ? month.blame1 : 0;
        let b2 = month.blame2 ? month.blame2 : 0;
        let b3 = month.blame3 ? month.blame3 : 0; 
        
        let map = month.map ? month.map : 0;
        let lic = month.lic ? month.lic : 0;
        averData.push(b0);
        blameData.push(b1 + b2 + b3);
        mapData.push(map);
        licData.push(lic); 
    });
    
      // this.chart3Options.series[0].data = averData;
      // this.chart3Options.series[1].data = blameData;
      // this.chart3Options.series[2].data = mapData;
      // this.chart3Options.series[3].data = licData;
      // console.log("==========> chart option : ", this.chart3Options.series)
      this.chart3.updateSeries([
        { name: 'Avertissement', data: averData },
        { name: 'Blame', data: blameData },
        { name: 'Map', data: mapData },
        { name: 'Licenciement', data: licData },
      ]);
      this.cdr.detectChanges();

   }, (error: any) => {
      console.error('Error fetching data:', error);
    });
  }

}
