import { Injectable } from '@angular/core';

import { BehaviorSubject } from 'rxjs';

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
    void this.getDistanceToCenter(index).catch((error: unknown) => {
      this.distanceError = 'Driving distance unavailable.';
      console.error('Failed to retrieve driving distance.', error);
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

  private async getDistanceToCenter(index: number): Promise<void> {
    const { Route } =
      await google.maps.importLibrary('routes') as google.maps.RoutesLibrary;
    const { routes } = await Route.computeRoutes({
      origin: { lat: 48.1351, lng: 11.5820 },
      destination: {
        lat: this.hotels[index].lat,
        lng: this.hotels[index].lng
      },
      travelMode: google.maps.TravelMode.DRIVING,
      fields: ['localizedValues']
    });

    const distance = routes?.[0]?.localizedValues?.distance;
    if (!distance) {
      throw new Error('Routes response did not include a distance.');
    }
    this.distanceKm = distance;
  }

}
