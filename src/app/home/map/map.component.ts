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
  marker!: google.maps.Marker;
  coordinates!: google.maps.LatLng;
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
    this.coordinates = new google.maps.LatLng(this.lat, this.lng);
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
    await google.maps.importLibrary('marker');

    this.map = new google.maps.Map(this.gmap.nativeElement, {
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
    const loc = new google.maps.LatLng(lat, lng);
    const search = {
      types: ['lodging'],
      location: loc,
      radius: 5000
    };

    this.places.nearbySearch(search, (results: any, status: any) => {
      if (status === google.maps.places.PlacesServiceStatus.OK &&
          results && results.length > 0) {
          const place = results[index] || results[0];
          const marker = new google.maps.marker.AdvancedMarkerElement({
            position: place.geometry?.location || loc,
            map: this.map
          }) as HotelMarker;

          marker.setIcon = (iconUrl: string): void => {
            const icon = document.createElement('img');
            icon.src = iconUrl;
            icon.alt = '';
            icon.style.width = '32px';
            icon.style.height = '32px';
            marker.content = icon;
          };
          marker.setMap = (map: google.maps.Map | null): void => {
            marker.map = map;
          };
          marker.setIcon('./assets/home.svg');
          marker.placeResult = place;

          this.popUpDataService.markers[index] = marker;
          google.maps.event.addListener(marker, 'click', () => { this.showPopUp(index); });
          setTimeout(this.dropMarker(index), index * 100);
      }
    });
  }

  dropMarker(i: number): any {
    return () => {
      this.popUpDataService.markers[i].setMap(this.map);
    };
  }

  showPopUp(index: any): any {
    this.popUpDataService.isPopUpHidden = false;
    this.popUpDataService.setSelectedIcon(index);
    this.popUpDataService.getImageUrl(index);
    this.popUpDataService.getHotelName(index);
  }

}
