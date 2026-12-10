PRODUCT AND SECTION PHOTOS

Main photos: replace a file here with a real photo of the SAME name and it
shows on the site automatically. JPG, at least 1200 px wide. Square for food,
portrait (4:5) for sarees, dupattas and fabric.

  Masalas           mutton-masala.jpg  chicken-masala.jpg  boti-masala.jpg  talakaya-masala.jpg
  Pindi vantalu     sakinalu.jpg  chekkalu.jpg  murukulu.jpg  ariselu.jpg  garijalu.jpg
                    bellam-gavvalu.jpg  nuvvula-undalu.jpg  sunnundalu.jpg
  Handlooms         ikat-silk-saree.jpg  ikat-cotton-saree.jpg  gadwal-saree-photo.jpg
                    ikat-dupatta.jpg  ikat-fabric.jpg
  Home banners      "Hero banner.png" (shown first)
                    "Telangana’s Folk Heritage Celebration.png"
                    "Telangana Handloom Sarees Heritage.png"
                    "Telangana Sweets and Savouries Tradition.png"
                    "Telangana Masalas_ Heritage Kitchen Flavours (1).png"
                    (shape 2:1, such as 1774 x 887; they are listed in src/data/banners.ts).
                    For a changed picture use a new name and update banners.ts so browsers refetch it.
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
