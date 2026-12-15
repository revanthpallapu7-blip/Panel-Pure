# Rooftop Intelligence setup

The Rooftop Intelligence module uses Google Places API (New) to resolve a business to a map location and Google Maps Platform Solar API to request rooftop building insights and detected-array information.

## Required Google Cloud setup

1. Create or select a Google Cloud project.
2. Enable billing for the project.
3. Enable **Places API (New)** and **Solar API**. Enable **Geocoding API** only if you later add address-only fallback geocoding.
4. Create an API key and restrict it to the APIs required by this server route. Do not expose this key in browser code or commit it to Git.
5. In the Vercel project settings, add this Environment Variable for Preview (and Production only when ready):
   - `GOOGLE_MAPS_PLATFORM_API_KEY` = your restricted Google Maps Platform API key
6. Redeploy the Preview deployment.

## What the module returns

- Places result: business name, formatted address, phone, website, place ID and coordinates.
- Solar API result: detected-array status, latest array imagery capture date, building imagery date, imagery quality, roof area and theoretical maximum roof panel potential.
- CRM comparison: compares available Places details against a selected lead or client. Only the returned business name, address, phone and website can be offered as corrections.

## Important interpretation rules

- `maxPotentialPanels` is the Solar API's maximum suggested roof potential, **not** the number of panels currently installed.
- `arrayCount` counts detected contiguous array polygons, **not individual solar modules**.
- `DETECTION_STATUS_ARRAYS_NOT_DETECTED` means no array was detected in the available imagery; it does not prove that no panels exist today.
- Imagery can be old and array-detection imagery can have a different capture date from building imagery.
- The API returns the closest building to the submitted coordinate. Always confirm the map pin identifies the correct roof before applying CRM changes.
- Google Solar API coverage varies by location. A missing result is not proof that a roof has no solar installation.
- Phone numbers and websites are Places listing data, not proof of ownership or current reachability. Email is not returned by this integration.

The route keeps the API key on the server and requires the existing dashboard administrator authorization.
