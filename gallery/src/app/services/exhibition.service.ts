import { Injectable } from '@angular/core';
import { ArtworkData } from '../models/artwork-data';

@Injectable({
  providedIn: 'root'
})
export class ExhibitionService {
  storageKey: string = 'gallery-walk-exhibition';
  title: string = 'My Exhibition';
  artworks: ArtworkData[] = [];

  constructor() {
    this.load();
  }

  load() {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      const data = JSON.parse(saved);
      this.title = data.title;
      this.artworks = data.artworks;
    }
  }

  save() {
    const data = {
      title: this.title,
      artworks: this.artworks
    };
    localStorage.setItem(this.storageKey, JSON.stringify(data));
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
      this.artworks.push(artwork);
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

  remove(id: number) {
    const kept: ArtworkData[] = [];
    for (let i = 0; i < this.artworks.length; i++) {
      if (this.artworks[i].id !== id) {
        kept.push(this.artworks[i]);
      }
    }
    this.artworks = kept;
    this.save();
  }
}
