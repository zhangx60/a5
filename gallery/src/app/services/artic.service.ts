import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, map } from 'rxjs';
import { ArtworkData } from '../models/artwork-data';

export interface ArtworkFilters {
  theme: string;
  style: string;
  artist: string;
  fromYear: number | null;
  toYear: number | null;
}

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

  async searchArtworks(keyword: string, filters?: ArtworkFilters): Promise<ArtworkData[]> {
    const clauses: object[] = [
      { term: { is_public_domain: true } },
      { match_phrase: { artwork_type_title: 'Painting' } },
      { exists: { field: 'image_id' } }
    ];

    const theme = filters?.theme.trim();
    if (theme) {
      clauses.push({
        bool: {
          should: [
            { match_phrase: { subject_titles: theme } },
            { match_phrase: { theme_titles: theme } }
          ],
          minimum_should_match: 1
        }
      });
    }

    const style = filters?.style.trim();
    if (style) {
      clauses.push({ match_phrase: { style_title: style } });
    }

    const artist = filters?.artist.trim();
    if (artist) {
      clauses.push({ match_phrase: { artist_title: artist } });
    }

    // Include works whose recorded date span overlaps the selected years.
    if (filters?.fromYear != null) {
      clauses.push({ range: { date_end: { gte: filters.fromYear } } });
    }
    if (filters?.toYear != null) {
      clauses.push({ range: { date_start: { lte: filters.toYear } } });
    }

    const query = {
      q: keyword.trim() || undefined,
      fields: this.fields,
      limit: 12,
      query: { bool: { filter: clauses } }
    };

    const response = await firstValueFrom(this.http.get<{ data: { image_id?: string }[] }>(
      this.baseUrl + '/artworks/search',
      { params: { params: JSON.stringify(query) } }
    ));

    return response.data
      .filter(item => item.image_id)
      .map(item => new ArtworkData(item));
  }
}
