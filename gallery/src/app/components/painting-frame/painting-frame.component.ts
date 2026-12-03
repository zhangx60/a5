import { Component, Input } from '@angular/core';
import { ArtworkData } from '../../models/artwork-data';

@Component({
  selector: 'app-painting-frame',
  templateUrl: './painting-frame.component.html',
  styleUrl: './painting-frame.component.css'
})
export class PaintingFrameComponent {
  @Input() artwork!: ArtworkData;
}