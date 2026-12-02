import { Component, Input } from '@angular/core';
import { ArtworkData } from '../../models/artwork-data';
import { ExhibitionService } from '../../services/exhibition.service';

@Component({
  selector: 'app-artwork-card',
  templateUrl: './artwork-card.component.html',
  styleUrl: './artwork-card.component.css'
})
export class ArtworkCardComponent {
  @Input() artwork!: ArtworkData;

  constructor(public exhibition: ExhibitionService) { }
}