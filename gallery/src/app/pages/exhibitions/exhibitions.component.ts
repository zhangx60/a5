import { Component } from '@angular/core';
import { ExhibitionService } from '../../services/exhibition.service';

@Component({
  selector: 'app-exhibitions',
  templateUrl: './exhibitions.component.html',
  styleUrl: './exhibitions.component.css'
})
export class ExhibitionsComponent {

  constructor(public exhibition: ExhibitionService) { }
}