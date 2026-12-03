
# TravelWeather | Smart Travel & Weather Planner

COM4381 - Web Services Technologies, Assignment 1

## Team members
| Name | Student ID |
| --- | --- |
| Mohmmad Dar Hamdan | 1230222 |
| Mohmmad Alkhateeb | 1231372 |

## Project description

TravelWeather is a frontend application that lets a user search for a city, see current weather conditions, and view a seven-day forecast (including today). It also suggests a day for outdoor plans based on forecast precipitation probability and maximum temperature.

## REST APIs

Both services are provided by Open-Meteo. The application sends GET requests using the JavaScript Fetch API and processes JSON responses.

1. **Geocoding API**: searches for a city by name and returns geographic coordinates.
   - Base URL: `https://geocoding-api.open-meteo.com`
   - Path: `/v1/search`
   - Query parameters: `name`, `count`, `language`, `format`
   - Documentation: https://open-meteo.com/en/docs/geocoding-api

2. **Weather Forecast API**: uses those coordinates to retrieve current and daily weather data.
   - Base URL: `https://api.open-meteo.com`
   - Path: `/v1/forecast`
   - Query parameters: `latitude`, `longitude`, `current`, `daily`, `forecast_days`, `timezone`
   - Documentation: https://open-meteo.com/en/docs

The first matching geocoding result is used in the current version. Its latitude and longitude are passed directly to the Weather Forecast API. The application displays the selected location and its weather.

## Technologies

- HTML5
- CSS3
- JavaScript (Fetch API, async/await)

No framework, additional JavaScript library, API key for the non-commercial public endpoints, or backend is required. An internet connection is required to retrieve API data.

## How to run

1. Open the project folder in Visual Studio Code.
2. Install the Live Server extension (Ritwick Dey), if not already installed.
3. In the Explorer, open `assignment1` and right-click `index.html`.
4. Select **Open with Live Server**.
5. Search for a city such as Paris, Ramallah, or London.

## Bonus feature: Best Day to Travel

The application scans the daily forecast and selects the day with the lowest maximum precipitation probability. If multiple days have the same probability, it selects the day whose maximum temperature is closest to 20 degrees Celsius. If both criteria are equal, the earliest matching day is retained. Days with missing precipitation probability or temperature are skipped.

This is a simple heuristic for outdoor planning, not an official travel recommendation or safety assessment. It uses the same forecast response and does not require another API.

## Suggested test cases

- Search for Paris and check the current weather and seven daily rows.
- Search for a different city and verify that the results and recommendation update.
- Search for a nonexistent city and check the error message.
- Try an empty search field and check that no request is sent.

## Data attribution

Weather and geocoding data are provided by [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Weather values are formatted for display, and the travel suggestion is calculated by the application.
