import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ResponsiveNavComponent } from './shared/components/responsive-nav/responsive-nav.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ResponsiveNavComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {}
