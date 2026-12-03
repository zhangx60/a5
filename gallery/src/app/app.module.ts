import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { GalleryWalkComponent } from './pages/gallery-walk/gallery-walk.component';
import { CurateComponent } from './pages/curate/curate.component';
import { ArtworkDetailComponent } from './pages/artwork-detail/artwork-detail.component';
import { ExhibitionsComponent } from './pages/exhibitions/exhibitions.component';
import { HeaderComponent } from './components/header/header.component';
import { ArtworkCardComponent } from './components/artwork-card/artwork-card.component';
import { PaintingFrameComponent } from './components/painting-frame/painting-frame.component';

@NgModule({
  declarations: [
    AppComponent,
    GalleryWalkComponent,
    CurateComponent,
    ArtworkDetailComponent,
    ExhibitionsComponent,
    HeaderComponent,
    ArtworkCardComponent,
    PaintingFrameComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }