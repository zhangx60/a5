import { Injectable } from '@angular/core';
import { ArtworkData } from '../models/artwork-data';
import { SAMPLE_ARTWORKS, getSampleArtwork } from '../models/sample-artworks';

export interface ExhibitionArtwork extends ArtworkData {
  curatorNote?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ExhibitionService {
  storageKey: string = 'gallery-walk-exhibition';
  title: string = 'My Exhibition';
  artworks: ExhibitionArtwork[] = [];

  constructor() {
    this.load();
  }

  load() {
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        const data = JSON.parse(saved);
        if (typeof data.title === 'string') {
          this.title = data.title;
        }
        if (Array.isArray(data.artworks)) {
          this.artworks = data.artworks;
          // older saves of the sample exhibition still point at the museum's images
          for (let i = 0; i < this.artworks.length; i++) {
            const sample = getSampleArtwork(this.artworks[i].id);
            if (sample) {
              this.artworks[i].imageUrl = sample.imageUrl;
            }
          }
        }
      }
    } catch (error) {
      // the saved data is broken (or storage is blocked): start with an empty exhibition
      console.warn('Could not read the saved exhibition, starting empty.', error);
      this.title = 'My Exhibition';
      this.artworks = [];
    }
  }

  // returns true if the exhibition was really saved in the browser
  save(): boolean {
    const data = {
      title: this.title,
      artworks: this.artworks
    };
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(data));
      return true;
    } catch (error) {
      // storage is full or blocked: keep working, the exhibition just won't survive a refresh
      console.warn('Could not save the exhibition.', error);
      return false;
    }
  }

  has(id: number): boolean {
    for (let i = 0; i < this.artworks.length; i++) {
      if (this.artworks[i].id === id) {
        return true;
      }
    }
    return false;
  }

  add(artwork: ArtworkData) {
    if (!this.has(artwork.id)) {
      this.artworks.push({ ...artwork });
      this.save();
    }
  }

  setCuratorNote(id: number, note: string) {
    const artwork = this.artworks.find(item => item.id === id);
    if (artwork && (artwork.curatorNote ?? '') !== note) {
      artwork.curatorNote = note;
      this.save();
    }
  }

  move(id: number, direction: -1 | 1) {
    const index = this.artworks.findIndex(artwork => artwork.id === id);
    const destination = index + direction;
    if (index < 0 || destination < 0 || destination >= this.artworks.length) {
      return;
    }

    const reordered = [...this.artworks];
    [reordered[index], reordered[destination]] = [reordered[destination], reordered[index]];
    this.artworks = reordered;
    this.save();
  }

  // fill the exhibition with three built-in paintings 
  loadSample() {
    const artworks: ExhibitionArtwork[] = [];
    for (let i = 0; i < SAMPLE_ARTWORKS.length; i++) {
      const artwork: ExhibitionArtwork = new ArtworkData(SAMPLE_ARTWORKS[i]);
      artwork.curatorNote = SAMPLE_ARTWORKS[i].curatorNote;
      artwork.imageUrl = SAMPLE_ARTWORKS[i].localImage;
      artworks.push(artwork);
    }
    this.title = 'Sample: Light and Leisure';
    this.artworks = artworks;
    this.save();
  }
  remove(id: number) {
    const kept: ExhibitionArtwork[] = [];
    for (let i = 0; i < this.artworks.length; i++) {
      if (this.artworks[i].id !== id) {
        kept.push(this.artworks[i]);
      }
    }
    this.artworks = kept;
    this.save();
  }
}
