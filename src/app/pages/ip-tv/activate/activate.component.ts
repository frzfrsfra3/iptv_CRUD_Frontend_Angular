import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-ip-tv-activate',
  standalone: true,
  template: `<p>Activate customer {{ id }}</p>`
})
export class IpTvActivateComponent implements OnInit {
  id!: string;
  constructor(private route: ActivatedRoute) {}
  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id')!;
  }
}