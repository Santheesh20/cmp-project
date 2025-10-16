import { Component, EventEmitter, Output, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-edit-customer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-customer.html',
  styleUrls: ['./edit-customer.css']
})
export class EditCustomerComponent {
  @Input() customer: any = {
    User_name: '',
    Phone: '',
    Email: '',
    Customer_Type: '',
    Address: { State: '', District: '', City: '', Pincode: '' },
    ISO_Date: ''
  };
  @Output() customerUpdated = new EventEmitter<any>();

  message = '';

  updateCustomer() {
    if (!this.customer || !this.customer._id) return;

    fetch(`http://localhost:9191/Edit_Customer/${this.customer._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(this.customer)
    })
    .then(res => res.json())
    .then(data => {
      this.message = "Customer updated successfully!";
      this.customerUpdated.emit(data); // Send updated customer to dashboard
    })
    .catch(err => {
      this.message = "Error updating customer!";
      console.error(err);
    });
  }
}
