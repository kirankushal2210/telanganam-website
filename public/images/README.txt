PRODUCT AND SECTION PHOTOS

Main photos: replace a file here with a real photo of the SAME name and it
shows on the site automatically. JPG, at least 1200 px wide. Square for food,
portrait (4:5) for sarees, dupattas and fabric.

  Masalas           mutton-masala.jpg  chicken-masala.jpg  boti-masala.jpg  talakaya-masala.jpg
  Pindi vantalu     sakinalu.jpg  chekkalu.jpg  murukulu.jpg  ariselu.jpg  garijalu.jpg
                    bellam-gavvalu.jpg  nuvvula-undalu.jpg  sunnundalu.jpg
  Handlooms         ikat-silk-saree.jpg  ikat-cotton-saree.jpg  gadwal-saree-photo.jpg
                    ikat-dupatta.jpg  ikat-fabric.jpg
  Home banners      hero-original-taste-festivals.jpg (shown first; 2600 x 1019, words across the
                    middle, so phones show its centre)  hero-telangana-sweets.png
                    hero-folk-heritage-celebration.png  hero-handloom-sarees.png
                    hero-gifts-festivals.jpg (a stand-in made from the dupatta photo: replace it)
                    hero-telangana-flavours.png (shape 1600 x 629; export at 3200 x 1258 or more so they stay
                    sharp on large and high-resolution screens; words on the right or left third;
                    they are listed in src/data/banners.ts). Paste a replacement under the same name;
                    for a changed picture use a new name and update banners.ts so browsers refetch it.
  Sections          catering.jpg  events.jpg  hero-telanganam.jpg  hero-celebration-crop.webp
                    service-catering-thali.jpg  service-corporate.jpg  service-folk.jpg
                    service-pandugas-bonalu.jpg

The three gift boxes reuse mutton-masala.jpg, sakinalu.jpg and ikat-dupatta.jpg
until they get their own photos (change "image" for them in src/data/catalog.ts).

Extra photos (back of pack, close-up of the weave, a dish made with the masala):
name them like mutton-masala-2.jpg, mutton-masala-3.jpg, then list them on the
product in src/data/catalog.ts:

  image: "/images/mutton-masala.jpg",
  gallery: ["/images/mutton-masala-2.jpg", "/images/mutton-masala-3.jpg"],

The product page then shows thumbnails under the main photo.

When every placeholder has been replaced, set illustrativePhotos to false in
src/data/config.ts. That removes the "Illustrative photo" labels.
