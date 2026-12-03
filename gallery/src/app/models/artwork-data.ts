export class ArtworkData {
  id: number = 0;
  title: string = 'Untitled';
  artist: string = 'Unknown artist';
  date: string = '';
  medium: string = '';
  imageId: string = '';
  altText: string = '';
  imageUrl: string = '';

  constructor(item: any) {
    this.id = item.id;
    if (item.title) {
      this.title = item.title;
    }
    if (item.artist_title) {
      this.artist = item.artist_title;
    }
    if (item.date_display) {
      this.date = item.date_display;
    }
    if (item.medium_display) {
      this.medium = item.medium_display;
    }
    if (item.image_id) {
      this.imageId = item.image_id;
    }
    if (item.thumbnail && item.thumbnail.alt_text) {
      this.altText = item.thumbnail.alt_text;
    }
    this.imageUrl = 'https://www.artic.edu/iiif/2/' + this.imageId + '/full/843,/0/default.jpg';
  }
}
