import { Component } from '@angular/core';
import { ArticService, ArtworkFilters } from '../../services/artic.service';
import { ArtworkData } from '../../models/artwork-data';

@Component({
  selector: 'app-curate',
  templateUrl: './curate.component.html',
  styleUrl: './curate.component.css'
})
export class CurateComponent {
  keyword: string = '';
  filters: ArtworkFilters = { theme: '', style: '', artist: '', fromYear: null, toYear: null };
  searching = false;
  results: ArtworkData[] = [];
  message: string = '';

  constructor(private artic: ArticService) { }

  async search() {
    if (this.searching) {
      return;
    }

    const { fromYear, toYear } = this.filters;
    if (fromYear != null && toYear != null && fromYear > toYear) {
      this.message = 'The start year must be earlier than or equal to the end year.';
      return;
    }

    this.searching = true;
    this.message = 'Searching…';
    this.results = [];

    try {
      this.results = await this.artic.searchArtworks(this.keyword, this.filters);
      if (this.results.length === 0) {
        this.message = 'No paintings found. Try another keyword or fewer filters.';
      } else {
        this.message = '';
      }
    } catch {
      this.message = 'Could not reach the museum. Please try again.';
    } finally {
      this.searching = false;
    }
  }
}
