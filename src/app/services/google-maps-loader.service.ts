import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class GoogleMapsLoaderService {
  private loadPromise: Promise<void> | null = null;

  load(): Promise<void> {
    if (typeof google !== 'undefined' && google.maps) {
      return Promise.resolve();
    }

    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loadPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.id = 'google-maps-script';
      script.src = 'https://maps.googleapis.com/maps/api/js?key=' +
        encodeURIComponent(environment.googleMapsApiKey) +
        '&libraries=places';
      script.async = true;
      script.defer = true;
      script.addEventListener('load', () => {
        if (typeof google !== 'undefined' && google.maps) {
          resolve();
        } else {
          this.loadPromise = null;
          reject(new Error('Google Maps API did not initialize after the script loaded.'));
        }
      }, { once: true });
      script.addEventListener('error', () => {
        this.loadPromise = null;
        script.remove();
        reject(new Error('Failed to load the Google Maps API script.'));
      }, { once: true });
      document.head.appendChild(script);
    });

    return this.loadPromise;
  }
}
