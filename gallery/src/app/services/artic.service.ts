import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { ArtworkData } from '../models/artwork-data';

@Injectable({
  providedIn: 'root'
})
export class ArticService {
  baseUrl: string = 'https://api.artic.edu/api/v1';
  fields: string = 'id,title,artist_title,date_display,image_id,thumbnail';

  constructor(private http: HttpClient) { }

  getArtwork(id: number) {
    return this.http.get<{ data: object }>(this.baseUrl + '/artworks/' + id, {
      params: { fields: this.fields + ',medium_display' }
    }).pipe(map(response => new ArtworkData(response.data)));
  }

  async searchArtworks(keyword: string): Promise<ArtworkData[]> {
    const url = this.baseUrl + '/artworks/search'
      + '?q=' + encodeURIComponent(keyword)
      + '&query[term][is_public_domain]=true'
      + '&fields=' + this.fields
      + '&limit=12';

    const response: any = await this.http.get(url).toPromise();

    const results: ArtworkData[] = [];
    for (let i = 0; i < response.data.length; i++) {
      const item = response.data[i];
      if (item.image_id) {
        results.push(new ArtworkData(item));
      }
    }
    return results;
  }
}
