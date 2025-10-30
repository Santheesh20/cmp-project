import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';

  // ✅ Replace localhost with your LAN IP
  private apiUrl = 'http://192.168.0.192:9191/Login';

  constructor(private http: HttpClient, private router: Router) {}

  login() {
    this.http.post<any>(this.apiUrl, {
      username: this.username,
      password: this.password
    }).subscribe({
      next: res => {
        if (res.success) {
          localStorage.setItem('adminLoggedIn', 'true');
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMessage = 'Invalid username or password';
        }
      },
      error: err => {
        console.error('Login error:', err);
        this.errorMessage = 'Unable to reach server. Please check your connection.';
      }
    });
  }
}
