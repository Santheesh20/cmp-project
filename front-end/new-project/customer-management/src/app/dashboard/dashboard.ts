/*
import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AddCustomerComponent } from '../add-customer/add-customer';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, AddCustomerComponent],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit {
  customers = signal<any[]>([]);
  plans = signal<any[]>([]);
  payments = signal<any[]>([]);
  showAddCustomer = false; // for inline add customer form
  ngOnInit(): void {
    const indicate = this;

    // Fetch Customers
    fetch("http://localhost:9191/Customers")
      .then(res => res.json())
      .then(data => indicate.customers.set(data));

    // Fetch Plans
    fetch("http://localhost:9191/Plans")
      .then(res => res.json())
      .then(data => indicate.plans.set(data));

    // Fetch Payments
    fetch("http://localhost:9191/Payments")
      .then(res => res.json())
      .then(data => indicate.payments.set(data));
  }

  goToAddCustomer() {
    this.showAddCustomer = true;
  }

  // Get Customer name from ID
  getCustomerName(customerId: string): string {
    const customer = this.customers().find(c => c._id === customerId);
    return customer ? customer.User_name : "Unknown";
  }

  // Get Plan name from ID
  getPlanName(planId: string): string {
    const plan = this.plans().find(p => p._id === planId);
    return plan ? (plan.name ? plan.name : plan.Plan_Name) : "Unknown";
  }
}*/
import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AddCustomerComponent } from '../add-customer/add-customer';
import { EditCustomerComponent } from '../edit-customer/edit-customer';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, AddCustomerComponent, EditCustomerComponent],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit {
  customers = signal<any[]>([]);
  plans = signal<any[]>([]);
  payments = signal<any[]>([]);

  showAddCustomer = false;
  showEditCustomer = false;
  selectedCustomer: any = null;
  toastMessage: string | null = null;

  currentSection = signal<'customers' | 'plans' | 'payments'>('customers');

  // Column filter list
  columnList = [
    { key: 'SNo', label: 'S.No' },
    { key: 'ID', label: 'ID' },
    { key: 'Name', label: 'Name' },
    { key: 'Phone', label: 'Phone' },
    { key: 'Email', label: 'Email' },
    { key: 'Type', label: 'Type' },
    { key: 'State', label: 'State' },
    { key: 'District', label: 'District' },
    { key: 'City', label: 'City' },
    { key: 'Pincode', label: 'Pincode' },
    { key: 'ISO_Date', label: 'ISO Date' },
    { key: 'Actions', label: 'Actions' },
  ];
  columnVisibility: any = {};
  rowVisibility: boolean[] = [];

  ngOnInit(): void {
    this.loadAllData();
    this.columnList.forEach(col => this.columnVisibility[col.key] = true);
  }

  loadAllData(): void {
    this.fetchCustomers();
    this.fetchPlans();
    this.fetchPayments();
  }

  fetchCustomers(): void {
    fetch("http://192.168.0.192:9191/Customers")
      .then(res => res.json())
      .then(data => {
        this.customers.set(data);
        this.rowVisibility = data.map(() => true);
      })
      .catch(() => console.log("Error loading customers"));
  }

  fetchPlans(): void {
    fetch("http://192.168.0.192:9191/Plans")
      .then(res => res.json())
      .then(data => this.plans.set(data))
      .catch(() => console.log("Error loading plans"));
  }

  fetchPayments(): void {
    fetch("http://192.168.0.192:9191/Payments")
      .then(res => res.json())
      .then(data => this.payments.set(data))
      .catch(() => console.log("Error loading payments"));
  }

  showSection(section: 'customers' | 'plans' | 'payments'): void {
    this.currentSection.set(section);
    this.closeModals();
  }
  

  goToAddCustomer(): void {
    this.showAddCustomer = true;
    this.showEditCustomer = false;
  }

  goToEditCustomer(customer: any): void {
    this.selectedCustomer = { ...customer };
    this.showEditCustomer = true;
    this.showAddCustomer = false;
  }

  closeModals(): void {
    this.showAddCustomer = false;
    this.showEditCustomer = false;
    this.selectedCustomer = null;
  }

  reloadCustomers(event: any): void {
    this.fetchCustomers();
    this.closeModals();
    this.showToast("Customer added successfully!");
  }
  reloadEditedCustomer(event: any): void {
    this.fetchCustomers();
    this.closeModals();
    this.showToast("Customer updated successfully!");
  }

  deleteCustomer(customer: any): void {
    if (!confirm("Are you sure to delete " + customer.User_name + "?")) return;

    const id = customer._id && customer._id.$oid ? customer._id.$oid : customer._id;

    fetch("http://localhost:9191/Delete_Customer/" + id, { method: "DELETE" })
      .then(res => {
        if (res.ok) {
          const newList = this.customers().filter(c => {
            const cid = c._id && c._id.$oid ? c._id.$oid : c._id;
            return cid !== id;
          });
          this.customers.set(newList); 
          this.rowVisibility = newList.map(() => true);
          this.showToast("Customer deleted successfully!");
        } else {
          this.showToast("Failed to delete customer");
        }
      })
      .catch(() => this.showToast("Error deleting customer"));
  }
  getCustomerName(customerId: string): string {
    const list = this.customers();
    for (let i = 0; i < list.length; i++) {
      const id = list[i]._id && list[i]._id.$oid ? list[i]._id.$oid : list[i]._id;
      if (id === customerId) return list[i].User_name;
    }
    return "Unknown";
  }
  getPlanName(planId: string): string {
    const list = this.plans();
    for (let i = 0; i < list.length; i++) {
      const id = list[i]._id && list[i]._id.$oid ? list[i]._id.$oid : list[i]._id;
      if (id === planId) return list[i].name || list[i].Plan_Name;
    }
    return "Unknown";
  }
  showToast(message: string): void {
    this.toastMessage = message;
    setTimeout(() => this.toastMessage = null, 3000);
  }
}


