import { Component, OnInit, OnDestroy, HostListener, ElementRef, ViewChild } from '@angular/core';
import { ExhibitionService } from '../../services/exhibition.service';

type Movement = 'forward' | 'back' | 'left' | 'right';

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

  @ViewChild('focusDialog', { static: true }) focusDialog!: ElementRef<HTMLDialogElement>;
  focusedIndex: number | null = null;
  readonly voiceGuideAvailable = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  private narration?: SpeechSynthesisUtterance;
  voiceGuideMessage = '';

  get isNarrating(): boolean {
    return this.narration !== undefined;
  }
  private returnZ = 0;
  private returnYaw = 0;
  private returnFocus: HTMLElement | null = null;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  get focusedArtwork() {
    return this.focusedIndex === null ? undefined : this.exhibition.artworks[this.focusedIndex];
  }

  segments: number[] = [];
  hallLength: number = 0;

  // where the visitor is (camZ) and where they look (yaw, in degrees)
  camZ: number = 0;
  yaw: number = 0;
  targetZ: number = 0;
  targetYaw: number = 0;

  keys = { forward: false, back: false, left: false, right: false };
  private readonly heldPointers = new Map<number, Movement>();
  readonly movementControls: { direction: Movement; label: string; symbol: string }[] = [
    { direction: 'left', label: 'Look left', symbol: '←' },
    { direction: 'forward', label: 'Walk forward', symbol: '↑' },
    { direction: 'back', label: 'Walk backward', symbol: '↓' },
    { direction: 'right', label: 'Look right', symbol: '→' }
  ];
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
    this.stopVoiceGuide();
  }

  // runs about 60 times per second
  tick(time: number) {
    let dt = time - this.lastTime;
    if (dt > 50) {
      dt = 50;
    }
    this.lastTime = time;

    const active = new Set(this.heldPointers.values());
    const forward = this.keys.forward || active.has('forward');
    const back = this.keys.back || active.has('back');
    const left = this.keys.left || active.has('left');
    const right = this.keys.right || active.has('right');

    this.targetZ += (Number(forward) - Number(back)) * 0.55 * dt;
    this.targetYaw += (Number(right) - Number(left)) * 0.09 * dt;

    // Walking without turning slowly brings the camera back to center.
    const walking = forward || back;
    const turning = left || right;
    if (walking && !turning) {
      this.targetYaw = this.targetYaw * 0.95;
    }

    // stay inside the hallway
    if (this.focusedIndex === null) {
      this.targetYaw = Math.max(-55, Math.min(55, this.targetYaw));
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
    const smooth = this.reducedMotion.matches ? 1 : Math.min(1, dt * 0.008);
    this.camZ += (this.targetZ - this.camZ) * smooth;
    this.yaw += (this.targetYaw - this.yaw) * smooth;

    this.frameId = requestAnimationFrame((t) => this.tick(t));
  }

  focusArtwork(index: number) {
    if (!this.exhibition.artworks[index]) {
      return;
    }

    this.stopVoiceGuide();

    if (this.focusedIndex === null) {
      this.returnZ = this.targetZ;
      this.returnYaw = this.targetYaw;
      this.returnFocus = document.activeElement as HTMLElement | null;
      this.clearMovement();
      this.focusDialog.nativeElement.showModal();
    }

    this.focusedIndex = index;
    this.targetZ = this.paintingDepth(index);
    this.targetYaw = this.isLeft(index) ? -90 : 90;
  }

  closeArtwork() {
    this.stopVoiceGuide();
    this.focusedIndex = null;
    this.targetZ = this.returnZ;
    this.targetYaw = this.returnYaw;
    this.focusDialog.nativeElement.close();
    this.returnFocus?.focus();
  }

  toggleVoiceGuide() {
    if (this.isNarrating) {
      this.stopVoiceGuide();
      return;
    }

    const art = this.focusedArtwork;
    if (!this.voiceGuideAvailable || !art) {
      return;
    }

    this.voiceGuideMessage = '';
    const text = [art.title, art.artist, art.date, art.altText]
      .map(part => part.trim())
      .filter(Boolean)
      .join('\n');
    const narration = new SpeechSynthesisUtterance(text);
    narration.onend = () => {
      if (this.narration === narration) {
        this.narration = undefined;
      }
    };
    narration.onerror = () => {
      if (this.narration === narration) {
        this.narration = undefined;
        this.voiceGuideMessage = 'The voice guide could not play. Please try again.';
      }
    };
    this.narration = narration;
    window.speechSynthesis.speak(narration);
  }

  private stopVoiceGuide() {
    this.voiceGuideMessage = '';
    if (this.narration) {
      this.narration = undefined;
      window.speechSynthesis.cancel();
    }
  }

  startMovement(event: PointerEvent, direction: Movement) {
    if (event.button !== 0) {
      return;
    }

    const button = event.currentTarget as HTMLButtonElement;
    button.setPointerCapture(event.pointerId);
    this.heldPointers.set(event.pointerId, direction);
    this.stepMovement(direction);
  }

  endMovement(event: PointerEvent) {
    this.heldPointers.delete(event.pointerId);
  }

  activateMovement(event: MouseEvent, direction: Movement) {
    if (event.detail === 0) {
      this.stepMovement(direction);
    }
  }

  private stepMovement(direction: Movement) {
    switch (direction) {
      case 'forward': this.targetZ += 36; break;
      case 'back': this.targetZ -= 36; break;
      case 'left': this.targetYaw -= 8; break;
      case 'right': this.targetYaw += 8; break;
    }
  }

  onWheel(event: WheelEvent) {
    if (this.focusedIndex !== null || event.ctrlKey || event.metaKey || !event.deltaY) {
      return;
    }

    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
    const distance = Math.max(-180, Math.min(180, event.deltaY * unit));
    this.targetZ += distance;
    event.preventDefault();
  }

  @HostListener('window:blur')
  clearMovement() {
    this.heldPointers.clear();
    this.keys = { forward: false, back: false, left: false, right: false };
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    const key = event.key.toLowerCase();
    if (this.focusedIndex !== null) {
      if (key === 'arrowleft' || key === 'arrowright') {
        const direction = key === 'arrowleft' ? -1 : 1;
        this.focusArtwork(this.focusedIndex + direction);
        event.preventDefault();
      }
      return;
    }

    const target = event.target as HTMLElement | null;
    if (event.altKey || event.ctrlKey || event.metaKey ||
        target?.closest('input, textarea, select, [contenteditable]')) {
      return;
    }

    if (key === 'enter' && !event.repeat && !target?.closest('button, a') &&
        this.exhibition.artworks.length) {
      const nearest = Math.round((this.camZ - this.START) / this.GAP);
      this.focusArtwork(Math.max(0, Math.min(nearest, this.exhibition.artworks.length - 1)));
      event.preventDefault();
    }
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
