import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GalleryWalkComponent } from './pages/gallery-walk/gallery-walk.component';
import { CurateComponent } from './pages/curate/curate.component';
import { ArtworkDetailComponent } from './pages/artwork-detail/artwork-detail.component';
import { ExhibitionsComponent } from './pages/exhibitions/exhibitions.component';

const routes: Routes = [
  { path: '', component: GalleryWalkComponent },
  { path: 'walk/:id', component: GalleryWalkComponent },
  { path: 'curate', component: CurateComponent },
  { path: 'artwork/:id', component: ArtworkDetailComponent },
  { path: 'exhibitions', component: ExhibitionsComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }