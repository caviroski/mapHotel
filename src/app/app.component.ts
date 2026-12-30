import { Component } from '@angular/core';
import { environment } from '../environments/environment';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    standalone: false
})
export class AppComponent {
  ngOnInit() {
    this.loadGoogleMapsScript();
  }

  title = 'mapHotel';

  private loadGoogleMapsScript(): void {
    if (document.getElementById('google-maps-script')) {
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = 'https://googleapis.com' + environment.googleMapsApiKey + '&libraries=places';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }
}
