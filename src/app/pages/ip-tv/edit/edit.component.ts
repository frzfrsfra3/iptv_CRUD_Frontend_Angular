import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-ip-tv-edit',
  standalone: true,
  template: `<p>Edit customer {{ id }}</p>`
})
export class IpTvEditComponent implements OnInit {
  id!: string;
  constructor(private route: ActivatedRoute) {}
  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id')!;
  }
}