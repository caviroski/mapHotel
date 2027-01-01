import { Injectable } from '@angular/core';

import { Observable, Observer, BehaviorSubject } from 'rxjs';

export interface HotelMarker extends google.maps.marker.AdvancedMarkerElement {
  placeResult?: google.maps.places.PlaceResult;
  iconElement?: HTMLImageElement;
}

@Injectable({
  providedIn: 'root'
})
export class PopUpDataService {

  markers: HotelMarker[] = [];
  SHOW_NUMBER_HOTELS = 3;
  hotels = [
    {
      lat: 48.1705,
      lng: 11.4616
    },
    {
      lat: 48.1505,
      lng: 11.7616
    },
    {
      lat: 48.2315,
      lng: 11.5820
    }
  ];
  directionsObservable: Observable<string> = new Observable<string>();
  hotelImage = new BehaviorSubject<string>('');
  hotelName = new BehaviorSubject<string>('');
  isPopUpHidden = true;
  distanceKm: string = '';
  distanceError = '';

  constructor() { }

  getImageUrl(index: number): void {
    const photo = this.markers[index]?.placeResult?.photos?.[0];
    this.hotelImage.next(photo?.getUrl({ maxWidth: 300, maxHeight: 200 }) || '');
  }

  getHotelName(index: number): void {
    this.hotelName.next(this.markers[index]?.placeResult?.name || '');
  }

  setSelectedIcon(index: number): void {
    this.allIconsToDefault();
    this.distanceKm = '';
    this.distanceError = '';
    this.getDistanceToCenter(index);
    this.directionsObservable.subscribe({
      next: response => {
        this.distanceKm = response;
      },
      error: (error: unknown) => {
        this.distanceError = 'Driving distance unavailable.';
        console.error('Failed to retrieve driving distance.', error);
      }
    });
    const marker = this.markers[index];
    if (marker?.iconElement) {
      marker.iconElement.src = './assets/home-active.svg';
    }
  }

  allIconsToDefault(): void {
    for (let i = 0; i < this.SHOW_NUMBER_HOTELS; i++) {
      const marker = this.markers[i];
      if (marker?.iconElement) {
        marker.iconElement.src = './assets/home.svg';
      }
    }
  }

  getDistanceToCenter(index: number): void {
    const directionsService = new google.maps.DirectionsService();
    this.directionsObservable = Observable.create((observer: Observer<string>) => {
      directionsService.route({
        origin: {lat: 48.1351, lng: 11.5820},
        destination: {lat: this.hotels[index].lat, lng: this.hotels[index].lng},
        travelMode: google.maps.TravelMode.DRIVING
      },
      (response, status) => {
        if (String(status) === 'OK') {
          const distance = response?.routes[0]?.legs[0]?.distance?.text;
          if (distance) {
            observer.next(distance);
          } else {
            observer.error(new Error('Directions response did not include a distance.'));
          }
        } else {
          observer.error(new Error('Directions request failed due to ' + status));
        }
      });
    });
  }

}
