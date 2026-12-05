import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ExhibitionService } from '../../services/exhibition.service';

@Component({
  selector: 'app-exhibition-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './exhibition-list.component.html',
  styleUrl: './exhibition-list.component.css'
})
export class ExhibitionListComponent {
  constructor(public exhibition: ExhibitionService) { }
}
