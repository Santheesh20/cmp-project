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

  constructor(private http: HttpClient, private router: Router) {}

  login() {
    this.http.post<any>('http://localhost:9191/Login', {
      username: this.username,
      password: this.password
    }).subscribe({
      next: res => {
        if (res.success) {
          localStorage.setItem('adminLoggedIn', 'true');
          this.router.navigate(['/dashboard']);
        }
      },
      error: err => {
        this.errorMessage = 'Invalid username or password';
      }
    });
  }
}

