import { Component, inject, PLATFORM_ID, AfterViewInit } from '@angular/core';
import { SharedModule } from './../../shared.module';
import { MatTableDataSource } from '@angular/material/table';
import { MaterialModules } from './../../../material.module';
import { isPlatformBrowser } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import { EditorComponent } from '../../editor/editor.component';


@Component({
  selector: 'app-dashboard',
  imports: [SharedModule, BaseChartDirective, EditorComponent],
  standalone: true,
  template: `<app-editor></app-editor>`,
  // templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements AfterViewInit {
  user = {
    name: 'John Doe',
    status: 'Inactive' // Change to 'Active' if the user has paid
  };

  earnings = {
    total: 50000,
    thisMonth: 12000,
    referrals: 15,
    closedDeals: 8
  };

  leads = new MatTableDataSource([
    { name: 'John Doe', status: 'In Progress', commission: 5000 },
    { name: 'Jane Smith', status: 'Closed', commission: 10000 }
  ]);

  team = new MatTableDataSource([
    { name: 'Alice Brown', referrals: 5, earnings: 15000, status: 'Active' },
    { name: 'Bob White', referrals: 3, earnings: 9000, status: 'Inactive' },
    { name: 'Charlie Green', referrals: 4, earnings: 12000, status: 'Active' }
  ]);

  displayedColumnsLeads = ['name', 'status', 'commission'];
  displayedColumnsTeam = ['name', 'referrals', 'earnings', 'status'];

  address = {
    street: '123 Main St',
    city: 'Mumbai',
    state: 'Maharashtra',
    zip: '400001'
  };

  teamStats = {
    active: this.team.data.filter(member => member.status === 'Active').length,
    inactive: this.team.data.filter(member => member.status === 'Inactive').length
  };

  monthlySummary = [
    { month: 'Jan', earnings: 5000 },
    { month: 'Feb', earnings: 7000 },
    { month: 'Mar', earnings: 8000 },
    { month: 'Apr', earnings: 12000 },
    { month: 'May', earnings: 15000 }
  ];

  platformId = inject(PLATFORM_ID);
  isBrowser = false;

  leadChartLabels: string[] = ["Information Qualified Leads(IQLs)", "Marketing Qualified Leads(MQLs)", "Product Qualified Leads(MQLs)", "Sales Qualified Leads(SQLs)"];
  leadsChartData: ChartConfiguration['data'] = {
    labels: this.leadChartLabels,
    datasets: [{ data: [100, 60, 20, 4], label: 'Leads' }]
  };
  
  leadsChartType: ChartType = 'pie';

  pieChartLabels: string[] = ['Active Members', 'Inactive Members'];
  pieChartData: ChartConfiguration['data'] = {
    labels: ['Active', 'Inactive'],
    datasets: [{ data: [10, 40], label: 'Users' }]
  };
  
  pieChartType: ChartType = 'pie';

  barChartData: ChartConfiguration['data'] = {
    labels: ['Jan', 'Feb', 'Mar'],
    datasets: [{ data: [100, 200, 300], label: 'Earnings' }]
  };

  barChartType: ChartType = 'bar';

  constructor() {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngAfterViewInit() {
    if (this.isBrowser) {
      this.loadCharts();
    }
  }

  private loadCharts() {
    // this.pieChartData = [{ data: [10, 5], backgroundColor: ['#4CAF50', '#FF5252'] }];
    // this.barChartLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May'];
    // this.barChartData = [{ data: [5000, 7000, 8000, 12000, 15000], label: 'Monthly Earnings', backgroundColor: '#3F51B5' }];
  }

  makePayment() {
    // Logic to handle payment
    alert(`${this.user.name} is making a payment of Rs 100 to activate the account.`);
    this.user.status = 'Active';
  }
}
