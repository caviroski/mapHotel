# MapHotel

MapHotel is an Angular application that displays hotel locations around Munich on Google Maps. Select a map marker to view the hotel name, photo, estimated distance from the city center, and a booking button.

## Features

- Google Maps with a Munich-centered default view
- Nearby lodging search through the Google Places API
- Animated hotel markers
- Hotel details popup
- Driving-distance lookup through Google Directions API

## Technology

- Angular 14
- TypeScript
- RxJS
- SCSS
- ESLint with Angular rules
- Google Maps JavaScript API
- Google Places and Directions services

## Prerequisites

- Node.js 16.10 or later in the Node 16 line is recommended for Angular CLI 14
- npm
- A Google Maps Platform API key

Enable these APIs for the key:

- Maps JavaScript API
- Places API
- Directions API

For local development, restrict the key to `http://localhost:4200/*` where practical.

## Installation

```bash
npm install
```

## Google Maps API Key

Create the git-ignored `src/environments/environment.local.ts` and set `googleMapsApiKey` there for local development. The default development configuration uses this file. Ensure the key is valid and the Maps JavaScript, Places, and Directions APIs are enabled.

Billing must also be enabled and linked to the same Google Cloud project as the API key. Enable it in [Google Cloud Console](https://console.cloud.google.com/project/_/billing/enable); Google Maps Platform usage may incur charges.

Configure a production key separately in `src/environments/environment.prod.ts` before a production build. Do not commit real API keys to the repository. Restrict keys and configure billing controls in Google Cloud Console.

## Development

Start the development server:

```bash
npm start
```

Open `http://localhost:4200/`. The application reloads automatically when source files change.

## Build

Create a development build:

```bash
npm run build -- --configuration development
```

Create an optimized production build:

```bash
npm run build -- --configuration production
```

Build files are written to `dist/mapHotel/`.

## Tests

Run unit tests:

```bash
npm test
```

Run lint:

```bash
npm run lint
```

Run end-to-end tests:

```bash
npm run e2e
```

## Project Structure

```text
src/
  app/
    home/
      map/             # Google Maps and marker logic
      popup/           # Selected hotel details
    services/          # Marker, hotel, image, and distance state
  assets/              # Application icons and images
  environments/        # Environment-specific configuration
```

## Notes

The hotel search currently uses fixed coordinates and displays up to three lodging markers. Google Places search results determine the available hotel names and photographs.
