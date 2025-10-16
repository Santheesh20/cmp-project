import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-delete-customer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './delete-customer.html'
})
export class DeleteCustomerComponent {
  @Input() customer: any;
  @Output() customerDeleted = new EventEmitter<string>();
  message = '';

  deleteCustomer() {
    if (!this.customer || !this.customer._id) {
      this.message = 'Invalid customer!';
      return;
    }

    const id = this.customer._id.$oid || this.customer._id;

    console.log("Deleting customer ID:", id);

    fetch(`http://localhost:9191/Delete_Customer/${id}`, { method: 'DELETE' })
      .then(res => {
        if (res.ok) {
          this.message = 'Customer deleted successfully!';
          this.customerDeleted.emit(id); // emit ID to parent
        } else {
          this.message = 'Failed to delete customer.';
        }
      })
      .catch(() => this.message = 'Error deleting customer.');
  }
}
