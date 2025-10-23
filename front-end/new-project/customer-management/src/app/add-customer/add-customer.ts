import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-add-customer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-customer.html',
  styleUrls: ['./add-customer.css']
})
export class AddCustomerComponent {
  @Output() customerAdded = new EventEmitter<any>(); // emit customer object

  customer: any = {
    User_name: '',
    Phone: '',
    Email: '',
    Customer_Type: '', 
    Address: { State: '', District: '', City: '', Pincode: '' },
    ISO_Date: ''
  };
  message = '';

  addCustomer() {
    fetch("http://localhost:9191/Add_Customer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(this.customer)
    })
    .then(res => res.json())
    .then(data => {
      this.message = "Customer added successfully!";
      this.customerAdded.emit(data); // emit the newly added customer
      // Reset form
      this.customer = { 
        User_name: '', 
        Phone: '', 
        Email: '', 
        Customer_Type: '', 
        Address: { State: '', District: '', City: '', Pincode: '' }, 
        ISO_Date: '' 
      };
    })
    .catch(err => {
      this.message = "Error adding customer!";
      console.error(err);
    });
  }
}
