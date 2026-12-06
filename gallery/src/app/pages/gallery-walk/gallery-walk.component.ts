import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { ExhibitionService } from '../../services/exhibition.service';

@Component({
  selector: 'app-gallery-walk',
  templateUrl: './gallery-walk.component.html',
  styleUrl: './gallery-walk.component.css'
})
export class GalleryWalkComponent implements OnInit, OnDestroy {
  // sizes of the hallway in px (must match the CSS file)
  HALF_WIDTH: number = 450;
  HALF_HEIGHT: number = 260;
  SEGMENT: number = 260;
  START: number = 520;
  GAP: number = 260;
  PERSPECTIVE: number = 700;

  segments: number[] = [];
  hallLength: number = 0;

  // where the visitor is (camZ) and where they look (yaw, in degrees)
  camZ: number = 0;
  yaw: number = 0;
  targetZ: number = 0;
  targetYaw: number = 0;

  keys = { forward: false, back: false, left: false, right: false };
  frameId: number = 0;
  lastTime: number = 0;

  constructor(public exhibition: ExhibitionService) { }

  ngOnInit() {
    const count = this.exhibition.artworks.length;
    const needed = this.START + count * this.GAP + 500;
    const segmentCount = Math.ceil(needed / this.SEGMENT);
    for (let k = 0; k < segmentCount; k++) {
      this.segments.push(-(k + 0.5) * this.SEGMENT);
    }
    this.hallLength = segmentCount * this.SEGMENT;

    this.lastTime = performance.now();
    this.frameId = requestAnimationFrame((time) => this.tick(time));
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.frameId);
  }

  // runs about 60 times per second
  tick(time: number) {
    let dt = time - this.lastTime;
    if (dt > 50) {
      dt = 50;
    }
    this.lastTime = time;

    if (this.keys.forward) {
      this.targetZ += 0.55 * dt;
    }
    if (this.keys.back) {
      this.targetZ -= 0.55 * dt;
    }
    if (this.keys.left) {
      this.targetYaw -= 0.09 * dt;
    }
    if (this.keys.right) {
      this.targetYaw += 0.09 * dt;
    }

    // walking without turning: slowly face forward again
    const walking = this.keys.forward || this.keys.back;
    const turning = this.keys.left || this.keys.right;
    if (walking && !turning) {
      this.targetYaw = this.targetYaw * 0.95;
    }

    // stay inside the hallway
    if (this.targetYaw > 55) {
      this.targetYaw = 55;
    }
    if (this.targetYaw < -55) {
      this.targetYaw = -55;
    }
    let maxZ = this.hallLength - 700;
    if (maxZ < 0) {
      maxZ = 0;
    }
    if (this.targetZ < 0) {
      this.targetZ = 0;
    }
    if (this.targetZ > maxZ) {
      this.targetZ = maxZ;
    }

    // glide toward the target instead of jumping
    let smooth = dt * 0.008;
    if (smooth > 1) {
      smooth = 1;
    }
    this.camZ += (this.targetZ - this.camZ) * smooth;
    this.yaw += (this.targetYaw - this.yaw) * smooth;

    this.frameId = requestAnimationFrame((t) => this.tick(t));
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT') {
      return;
    }
    const key = event.key.toLowerCase();
    if (key === 'w' || key === 'arrowup') {
      this.keys.forward = true;
      event.preventDefault();
    }
    if (key === 's' || key === 'arrowdown') {
      this.keys.back = true;
      event.preventDefault();
    }
    if (key === 'a' || key === 'arrowleft') {
      this.keys.left = true;
      event.preventDefault();
    }
    if (key === 'd' || key === 'arrowright') {
      this.keys.right = true;
      event.preventDefault();
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent) {
    const key = event.key.toLowerCase();
    if (key === 'w' || key === 'arrowup') {
      this.keys.forward = false;
    }
    if (key === 's' || key === 'arrowdown') {
      this.keys.back = false;
    }
    if (key === 'a' || key === 'arrowleft') {
      this.keys.left = false;
    }
    if (key === 'd' || key === 'arrowright') {
      this.keys.right = false;
    }
  }

  // the whole hallway moves and turns around the visitor
  worldTransform(): string {
    return 'translateZ(' + this.PERSPECTIVE + 'px) rotateY(' + this.yaw + 'deg) translateZ(' + this.camZ + 'px)';
  }

  // put one flat piece (wall, floor, painting...) somewhere in 3D
  place(x: number, y: number, z: number, turnY: number, turnX: number): string {
    return 'translate3d(' + x + 'px,' + y + 'px,' + z + 'px) rotateY(' + turnY + 'deg) rotateX(' + turnX + 'deg) translate(-50%,-50%)';
  }

  isLeft(i: number): boolean {
    return i % 2 === 0;
  }

  paintingDepth(i: number): number {
    return this.START + i * this.GAP;
  }

  paintingTransform(i: number): string {
    const depth = this.paintingDepth(i);
    if (this.isLeft(i)) {
      return this.place(-this.HALF_WIDTH + 3, -10, -depth, 90, 0);
    } else {
      return this.place(this.HALF_WIDTH - 3, -10, -depth, -90, 0);
    }
  }

  // hide a painting once the visitor has walked past it
  paintingVisibility(i: number): string {
    let x = this.HALF_WIDTH;
    if (this.isLeft(i)) {
      x = -this.HALF_WIDTH;
    }
    const z = -this.paintingDepth(i);
    const rad = this.yaw * Math.PI / 180;
    const distanceAhead = -x * Math.sin(rad) + (z + this.camZ) * Math.cos(rad);
    if (distanceAhead > -60) {
      return 'hidden';
    }
    return 'visible';
  }
}