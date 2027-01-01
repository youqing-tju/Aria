# Notices

## Project and art

The project's [MIT license](LICENSE) is unchanged. Aria's included backgrounds, icon, four original mascots, interface graphics and drawing instructions were created for this project. The academy mascots are Lumen, Pip, Sorrel and Nova. The sources for the illustrations live in `tools/art` in the source distribution. No game files, source screenshots, extracted sprites, logos, music or fonts are included. Windows supplies Segoe UI, Georgia and Consolas at runtime. Static development previews use locally installed substitute fonts.

Fictional settings and design references are inspiration only. Their names, characters and underlying designs remain with their respective rights holders. The Aria license does not grant rights to other people's characters, artwork, trademarks, brands or user-installed packs. Keep private or uncleared fan art outside this tree and outside any redistributed application. Aria has no affiliation with the owners of works used as visual references.

## Local code and runtime

- [Dropbox json11 v1.0.0](https://github.com/dropbox/json11/tree/v1.0.0) is distributed under the [included MIT notice](third_party/json11/LICENSE.txt). Local changes include an explicit fixed-width integer header, a smaller parsing depth bound and rejection of duplicate object keys.
- The Windows preview uses GCC's C++ and compiler runtime libraries under the [GCC Runtime Library Exception 3.1](third_party/runtime/GCC-Runtime-Exception.txt) to [GPLv3](third_party/runtime/GPL-3.txt).
- The Windows build uses MinGW-w64 and winpthreads. The [MinGW-w64 notices](third_party/runtime/MinGW-w64.txt) are included from the Debian 13 cross-toolchain package. The text also covers components of that toolchain that may be unused by this build.
- OS APIs, system graphics components and system fonts remain part of Windows. No Windows system DLL is redistributed.

## Optional weather

Weather data is provided by [Open-Meteo](https://open-meteo.com/), available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Aria rounds the temperature to whole degrees Celsius and maps the weather code to a short English label. Data can be delayed or unavailable. Geocoding uses [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) based on [GeoNames](https://www.geonames.org/). See the [forecast documentation](https://open-meteo.com/en/docs).

The free hosted API is for non-commercial use under the [service terms](https://open-meteo.com/en/terms). Project licensing and access to a hosted API are separate matters. Review provider terms and choose a permitted endpoint before commercial deployment. No API key is bundled.
