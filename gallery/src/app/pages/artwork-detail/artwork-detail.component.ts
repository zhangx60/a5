import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { ArtworkData } from '../../models/artwork-data';
import { ArticService } from '../../services/artic.service';
import { getSampleArtwork } from '../../models/sample-artworks';

interface ArtworkDetailState {
  artwork?: ArtworkData;
  message?: string;
}

@Component({
  selector: 'app-artwork-detail',
  templateUrl: './artwork-detail.component.html',
  styleUrl: './artwork-detail.component.css'
})
export class ArtworkDetailComponent {
  readonly state$ = this.route.paramMap.pipe(
    switchMap(params => {
      const id = Number(params.get('id'));
      if (!Number.isSafeInteger(id) || id < 1) {
        return of<ArtworkDetailState>({ message: 'Artwork not found.' });
      }
      // the three sample paintings are stored in the app, so they work without the museum's API
      const sample = getSampleArtwork(id);
      if (sample) {
        return of<ArtworkDetailState>({ artwork: sample });
      }

      return this.artic.getArtwork(id).pipe(
        map((artwork): ArtworkDetailState => ({ artwork })),
        catchError(error => of<ArtworkDetailState>({
          message: error.status === 404
            ? 'Artwork not found.'
            : 'Could not load this artwork. Please try again.'
        })),
        startWith<ArtworkDetailState>({ message: 'Loading artwork…' })
      );
    })
  );

  constructor(private route: ActivatedRoute, private artic: ArticService) { }
}
