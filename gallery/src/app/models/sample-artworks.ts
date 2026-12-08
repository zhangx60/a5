// Three public-domain paintings from the Art Institute of Chicago.
// They are stored in the app so first-time visitors can try the 3D gallery
// without searching first. 
import { ArtworkData } from './artwork-data';
export const SAMPLE_ARTWORKS = [
  {
    id: 16568,
    title: 'Water Lilies',
    artist_title: 'Claude Monet',
    date_display: '1906',
    medium_display: 'Oil on canvas',
    image_id: '3c27b499-af56-f0d5-93b5-a7f2f1ad5813',
    localImage: 'assets/sample/water-lilies.jpg',
    thumbnail: {
      alt_text: 'Painting of a pond seen up close spotted with thickly painted pink and white water lilies and a shadow across the top third of the picture.'
    },
    curatorNote: 'Monet painted his own water garden at Giverny again and again. Here the sky only appears as a reflection.'
  },
  {
    id: 27992,
    title: 'A Sunday on La Grande Jatte — 1884',
    artist_title: 'Georges Seurat',
    date_display: '1884–86',
    medium_display: 'Oil on canvas',
    image_id: '2d484387-2509-5e8e-2c43-22f9981972eb',
    localImage: 'assets/sample/grande-jatte.jpg',
    thumbnail: {
      alt_text: 'Painting made of tiny dots of color showing Parisians relaxing, strolling and boating in a sunny park beside the River Seine.'
    },
    curatorNote: 'Step close and the people dissolve into dots of pure color; step back and they come together again.'
  },
  {
    id: 28560,
    title: 'The Bedroom',
    artist_title: 'Vincent van Gogh',
    date_display: '1889',
    medium_display: 'Oil on canvas',
    image_id: '6644829f-f292-c5c4-a73c-0356a6fdbf0d',
    localImage: 'assets/sample/bedroom.jpg',
    thumbnail: {
      alt_text: 'Brightly colored painting of a small bedroom with a wooden bed, two chairs, a small table and pictures hanging on the walls.'
    },
    curatorNote: 'Van Gogh liked this room so much that he painted it three times. This is the second version.'
  }
];


// returns the built-in copy of a sample painting, or undefined if the id is not one of them
export function getSampleArtwork(id: number): ArtworkData | undefined {
  for (let i = 0; i < SAMPLE_ARTWORKS.length; i++) {
    if (SAMPLE_ARTWORKS[i].id === id) {
      const artwork = new ArtworkData(SAMPLE_ARTWORKS[i]);
      artwork.imageUrl = SAMPLE_ARTWORKS[i].localImage;
      return artwork;
    }
  }
  return undefined;
}