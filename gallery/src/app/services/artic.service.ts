import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, map, timeout } from 'rxjs';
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
  // give up if the museum has not answered after 10 seconds
  timeoutMs: number = 10000;

  constructor(private http: HttpClient) { }

  getArtwork(id: number) {
    return this.http.get<{ data: object }>(this.baseUrl + '/artworks/' + id, {
      params: { fields: this.fields + ',medium_display' }
      }).pipe(timeout(this.timeoutMs), map(response => new ArtworkData(response.data)));
  }

  async searchArtworks(keyword: string, filters?: ArtworkFilters): Promise<ArtworkData[]> {
    const params: Record<string, string> = { fields: this.fields, limit: '12' };
    if (keyword.trim()) {
      params['q'] = keyword.trim();
    }

    let filterIndex = 0;
    const addFilter = (fields: Record<string, string>) => {
      const prefix = 'query[bool][filter][' + filterIndex++ + ']';
      for (const [key, value] of Object.entries(fields)) {
        params[prefix + key] = value;
      }
    };

    addFilter({ '[term][is_public_domain]': 'true' });
    addFilter({ '[match_phrase][artwork_type_title]': 'Painting' });
    addFilter({ '[exists][field]': 'image_id' });

    const theme = filters?.theme.trim();
    if (theme) {
      addFilter({
        '[bool][should][0][match_phrase][subject_titles]': theme,
        '[bool][should][1][match_phrase][theme_titles]': theme,
        '[bool][minimum_should_match]': '1'
      });
    }

    const style = filters?.style.trim();
    if (style) {
      addFilter({ '[match_phrase][style_title]': style });
    }

    const artist = filters?.artist.trim();
    if (artist) {
      addFilter({ '[match_phrase][artist_title]': artist });
    }

    // Include works whose recorded date span overlaps the selected years.
    if (filters?.fromYear != null) {
      addFilter({ '[range][date_end][gte]': String(filters.fromYear) });
    }
    if (filters?.toYear != null) {
      addFilter({ '[range][date_start][lte]': String(filters.toYear) });
    }

    const response = await firstValueFrom(this.http.get<{ data: { image_id?: string }[] }>(
      this.baseUrl + '/artworks/search',
      { params }
    ).pipe(timeout(this.timeoutMs)));

    return response.data
      .filter(item => item.image_id)
      .map(item => new ArtworkData(item));
  }
}
