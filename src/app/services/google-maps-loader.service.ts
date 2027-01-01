import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

declare global {
  interface Window {
    googleMapsApiReady?: () => void;
  }
}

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
        '&libraries=places&loading=async&callback=googleMapsApiReady';
      script.async = true;
      script.defer = true;
      window.googleMapsApiReady = () => {
        delete window.googleMapsApiReady;
        if (typeof google !== 'undefined' &&
            typeof google.maps.importLibrary === 'function') {
          resolve();
        } else {
          this.loadPromise = null;
          script.remove();
          reject(new Error('Google Maps API did not initialize after the script loaded.'));
        }
      };
      script.addEventListener('error', () => {
        delete window.googleMapsApiReady;
        this.loadPromise = null;
        script.remove();
        reject(new Error('Failed to load the Google Maps API script.'));
      }, { once: true });
      document.head.appendChild(script);
    });

    return this.loadPromise;
  }
}
