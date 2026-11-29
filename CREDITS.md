# Credits — The 4:04 to Nowhere

Photographs used in the tunnel gallery (`public/tunnel/photos.json` and `public/tunnel/*.webp`).

All photographs below are **public domain** or **CC0**, sourced from institutions that publish such
material openly. Every license was verified through the source's own metadata API at sourcing time
(Met Museum Open Access `isPublicDomain` flag; Wikimedia Commons `LicenseShortName`) before the image
was recorded. No unverified or non-free licenses are included.

| File | Source collection | Source URL | License | Credit line |
|---|---|---|---|---|
| `01.webp` | Metropolitan Museum of Art (Open Access) | https://www.metmuseum.org/art/collection/search/287312 | Public domain | Gilman Collection, Gift of The Howard Gilman Foundation, 2005 |
| `02.webp` | Metropolitan Museum of Art (Open Access) | https://www.metmuseum.org/art/collection/search/285453 | Public domain | Gilman Collection, Gift of The Howard Gilman Foundation, 2005 |
| `03.webp` | Metropolitan Museum of Art (Open Access) | https://www.metmuseum.org/art/collection/search/372875 | Public domain | Harris Brisbane Dick Fund, 1917 |
| `04.webp` | Metropolitan Museum of Art (Open Access) | https://www.metmuseum.org/art/collection/search/264519 | Public domain | Gift of Matthew Dontzin, 1985 |
| `05.webp` | Metropolitan Museum of Art (Open Access) | https://www.metmuseum.org/art/collection/search/659668 | Public domain | Bequest of Adele S. Colgate, 1962 |
| `06.webp` | Metropolitan Museum of Art (Open Access) | https://www.metmuseum.org/art/collection/search/268079 | Public domain | Harris Brisbane Dick Fund, 1933 |
| `07.webp` | Metropolitan Museum of Art (Open Access) | https://www.metmuseum.org/art/collection/search/264527 | Public domain | Gift of Matthew Dontzin, 1985 |
| `08.webp` | Metropolitan Museum of Art (Open Access) | https://www.metmuseum.org/art/collection/search/283158 | Public domain | Gilman Collection, Purchase, Alfred Stieglitz Society Gifts, 2005 |
| `09.webp` | Metropolitan Museum of Art (Open Access) | https://www.metmuseum.org/art/collection/search/390328 | Public domain | Bequest of Herbert Mitchell, 2008 |
| `10.webp` | Metropolitan Museum of Art (Open Access) | https://www.metmuseum.org/art/collection/search/390329 | Public domain | Bequest of Herbert Mitchell, 2008 |
| `11.webp` | Wikimedia Commons | https://commons.wikimedia.org/wiki/File:Howrah_Station.jpg | CC0 | Howrah Station, by Lovedimpy, via Wikimedia Commons; CC0 |
| `12.webp` | Wikimedia Commons | https://commons.wikimedia.org/wiki/File:Stephenson%27s_Rocket_drawing.jpg | Public domain | Stephenson's Rocket drawing by William M. Connolley, via Wikimedia Commons; public domain |

## Sources

- **Metropolitan Museum of Art — Open Access**: images queried via the Open Access API
  (`/public/collection/v1.1/search`, `/public/collection/v1/objects/<id>`); each record checked for
  `isPublicDomain: true` before use. Object pages:
  https://www.metmuseum.org/art/collection/search/287312 ·
  https://www.metmuseum.org/art/collection/search/285453 ·
  https://www.metmuseum.org/art/collection/search/372875 ·
  https://www.metmuseum.org/art/collection/search/264519 ·
  https://www.metmuseum.org/art/collection/search/659668 ·
  https://www.metmuseum.org/art/collection/search/268079 ·
  https://www.metmuseum.org/art/collection/search/264527 ·
  https://www.metmuseum.org/art/collection/search/283158 ·
  https://www.metmuseum.org/art/collection/search/390328 ·
  https://www.metmuseum.org/art/collection/search/390329
- **Wikimedia Commons**: file pages queried via the Commons API
  (`action=query&generator=search&prop=imageinfo&iiprop=extmetadata`); each file's
  `LicenseShortName` checked (Public domain / CC0) before use.
- All frames processed locally: resize to max 1280 px wide, WebP quality 70, metadata stripped.

## Notes for maintainers

- Frames are served from `public/tunnel/`, listed in `public/tunnel/photos.json` (the shape consumed by
  `components/journey/Tunnel.tsx`: `file`, `alt`, `caption`, `source`, `sourceUrl`, `license`, `credit`).
- If a source image's license ever becomes unclear, replace the frame and set `"license": "TODO verify"`,
  flagging it in this file — do **not** ship unverified data.
