import { Component } from '@angular/core';
import { ArticService } from '../../services/artic.service';
import { ArtworkData } from '../../models/artwork-data';

@Component({
  selector: 'app-curate',
  templateUrl: './curate.component.html',
  styleUrl: './curate.component.css'
})
export class CurateComponent {
  keyword: string = '';
  results: ArtworkData[] = [];
  message: string = '';

  constructor(private artic: ArticService) { }

  async search() {
    if (this.keyword.trim() === '') {
      return;
    }
    this.message = 'Searching...';
    this.results = [];

    try {
      this.results = await this.artic.searchArtworks(this.keyword);
      if (this.results.length === 0) {
        this.message = 'No paintings found. Try another word.';
      } else {
        this.message = '';
      }
    } catch (error) {
      this.message = 'Could not reach the museum. Please try again.';
    }
  }
}