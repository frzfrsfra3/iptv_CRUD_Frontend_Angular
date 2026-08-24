import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { IpTvStore } from '../../../core/services/ip-tv-store';
import { IpTvProfilesStore } from '../../../core/services/ip-tv-profiles-store';

@Component({
  selector: 'app-add',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './add.html'
})
export class Add implements OnInit {
  form!: FormGroup;
  profiles: any[] = [];
  successSnackBar = false;
  errorSnackBar = false;
  errorMessage = '';
  generalSettings: any = {};
  iptv_password_length = 8;
  iptv_password_type = 'manual';
  isPasswordDisabled = false;

  constructor(
    private fb: FormBuilder,
    private ipTvStore: IpTvStore,
    private profilesStore: IpTvProfilesStore,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    // Read localStorage only in the browser
    if (typeof localStorage !== 'undefined') {
      this.generalSettings = JSON.parse(localStorage.getItem('generalSettings') || '{}');
      this.iptv_password_length = this.generalSettings?.iptv_password_length ?? 8;
      this.iptv_password_type = this.generalSettings?.iptv_password_type ?? 'manual';
      this.isPasswordDisabled = this.iptv_password_type === 'auto';
    }

    this.form = this.fb.group({
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      username: [{ value: '', disabled: true }, Validators.required],
      password: [{ value: '', disabled: this.isPasswordDisabled }, Validators.required],
      phone_number: ['', [Validators.required, Validators.pattern('^[1-9]\\d{6,13}$')]],
      profile_id: [null, Validators.required],
      mac_address: [''],
      device_number: ['']
    });

    if (this.iptv_password_type === 'auto') {
      this.form.patchValue({ password: this.generatePassword() });
    }

    this.profilesStore.fetchProfiles().subscribe(() => {
      this.profilesStore.profiles$.subscribe(data => (this.profiles = data));
    });
  }

  generatePassword() {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < this.iptv_password_length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  onPhoneBlur() {
    const phone = this.form.get('phone_number')?.value;
    if (phone && phone.length > 4) {
      let currentTimeStamp = Math.floor(Date.now() / 1000).toString();
      currentTimeStamp = currentTimeStamp.slice(5);
      const last4Digits = phone.slice(-4);
      this.form.patchValue({ username: `${last4Digits}${currentTimeStamp}samtv` });
    } else {
      this.errorMessage = 'Phone number must be at least 5 digits';
      this.errorSnackBar = true;
    }
  }

  onSubmit() {
    if (this.form.invalid) return;
    const payload = this.form.getRawValue();
    this.ipTvStore.createCustomer(payload).subscribe({
      next: () => {
        this.successSnackBar = true;
        this.snackBar.open('Customer Added Successfully', 'Close', { duration: 2000 });
        setTimeout(() => this.router.navigate(['/ip-tv']), 2000);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Something bad happened';
        this.errorSnackBar = true;
      }
    });
  }
}