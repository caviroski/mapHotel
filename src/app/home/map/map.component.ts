import { Component, ViewChild, ElementRef, AfterViewInit } from '@angular/core';

import { GoogleMapsLoaderService } from '../../services/google-maps-loader.service';
import { HotelMarker, PopUpDataService } from '../../services/pop-up-data.service';

@Component({
    selector: 'app-map',
    templateUrl: './map.component.html',
    styleUrls: ['./map.component.scss'],
    standalone: false
})
export class MapComponent implements AfterViewInit {

  @ViewChild('mapContainer', {static: false}) gmap!: ElementRef;
  map!: google.maps.Map;
  coordinates!: google.maps.LatLngLiteral;
  mapOptions!: google.maps.MapOptions;
  lat = 48.1351;
  lng = 11.5820;
  places: any;

  constructor(
    private googleMapsLoaderService: GoogleMapsLoaderService,
    private popUpDataService: PopUpDataService
  ) { }

  ngAfterViewInit(): void {
    void this.initializeMap().catch(error => {
      console.error('Failed to initialize Google Maps.', error);
    });
  }

  private async initializeMap(): Promise<void> {
    await this.googleMapsLoaderService.load();
    this.coordinates = { lat: this.lat, lng: this.lng };
    this.mapOptions = {
      center: this.coordinates,
      zoom: 10,
      panControl: false,
      zoomControl: false,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false
    };
    await this.mapInitializer();
  }

  async mapInitializer(): Promise<void> {
    const { Map } =
      await google.maps.importLibrary('maps') as google.maps.MapsLibrary;
    await google.maps.importLibrary('marker');

    this.map = new Map(this.gmap.nativeElement, {
      ...this.mapOptions,
      mapId: 'YOUR_MAP_ID'
    });

    this.places = new google.maps.places.PlacesService(this.map);

    for (let i = 0; i < this.popUpDataService.SHOW_NUMBER_HOTELS; i++) {
      this.search(
        this.popUpDataService.hotels[i].lat,
        this.popUpDataService.hotels[i].lng,
        i
      );
    }
  }

  search(lat: number, lng: number, index: number): void {
    const loc: google.maps.LatLngLiteral = { lat, lng };
    const search = {
      types: ['lodging'],
      location: loc,
      radius: 5000
    };

    this.places.nearbySearch(search, (results: any, status: any) => {
      if (status === google.maps.places.PlacesServiceStatus.OK &&
          results && results.length > 0) {
          const place = results[index] || results[0];
          const icon = document.createElement('img');
          icon.src = './assets/home.svg';
          icon.alt = '';
          icon.style.width = '32px';
          icon.style.height = '32px';
          const marker = new google.maps.marker.AdvancedMarkerElement({
            position: place.geometry?.location || loc,
            content: icon
          }) as HotelMarker;
          marker.iconElement = icon;
          marker.placeResult = place;

          this.popUpDataService.markers[index] = marker;
          google.maps.event.addListener(marker, 'click', () => { this.showPopUp(index); });
          setTimeout(() => this.dropMarker(index), index * 100);
      }
    });
  }

  dropMarker(i: number): void {
    const marker = this.popUpDataService.markers[i];
    if (marker) {
      marker.map = this.map;
    }
  }

  showPopUp(index: any): any {
    this.popUpDataService.isPopUpHidden = false;
    this.popUpDataService.setSelectedIcon(index);
    this.popUpDataService.getImageUrl(index);
    this.popUpDataService.getHotelName(index);
  }

}
