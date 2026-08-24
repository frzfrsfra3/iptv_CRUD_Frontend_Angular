import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-profiles-edit',
  standalone: true,
  template: `<p>Edit profile {{ id }}</p>`
})
export class ProfilesEditComponent implements OnInit {
  id!: string;
  constructor(private route: ActivatedRoute) {}
  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id')!;
  }
}