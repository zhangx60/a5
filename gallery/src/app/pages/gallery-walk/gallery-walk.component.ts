import { Component, OnInit, OnDestroy, HostListener, ElementRef, ViewChild } from '@angular/core';
import { ExhibitionService } from '../../services/exhibition.service';

type Movement = 'forward' | 'back' | 'strafeLeft' | 'strafeRight' | 'left' | 'right';

const KEY_MOVEMENT: Partial<Record<string, Movement>> = {
  w: 'forward', arrowup: 'forward',
  s: 'back', arrowdown: 'back',
  a: 'strafeLeft', d: 'strafeRight',
  arrowleft: 'left', arrowright: 'right'
};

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
  titleMessage = '';

  saveExhibitionTitle(input: HTMLInputElement) {
    const title = input.value.trim();
    if (!title) {
      input.setCustomValidity('Enter an exhibition title.');
      input.reportValidity();
      return;
    }

    this.exhibition.title = title;
    const saved = this.exhibition.save();
    input.value = title;
    if (saved) {
      this.titleMessage = 'Title saved.';
    } else {
      this.titleMessage = 'Title changed, but your browser is blocking storage, so it will be lost after a refresh.';
    }
  }

  get isNarrating(): boolean {
    return this.narration !== undefined;
  }
  private returnX = 0;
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
  camX = 0;
  camZ: number = 0;
  yaw: number = 0;
  targetX = 0;
  targetZ: number = 0;
  targetYaw: number = 0;

  private readonly heldKeys = new Map<string, Movement>();
  private readonly touchControlsKey = 'gallery-walk-touch-controls';
  showTouchControls = this.loadTouchControlsSetting();

  // the browser can block storage, so fall back to showing the controls
  loadTouchControlsSetting(): boolean {
    try {
      return localStorage.getItem(this.touchControlsKey) !== 'hidden';
    } catch {
      return true;
    }
  }

  toggleTouchControls() {
    this.showTouchControls = !this.showTouchControls;
    this.heldPointers.clear();
    try {
      localStorage.setItem(this.touchControlsKey, this.showTouchControls ? 'shown' : 'hidden');
    } catch {
      // storage blocked: the choice just won't be remembered
    }
  }
  private readonly heldPointers = new Map<number, Movement>();
  readonly movementControls: { direction: Movement; label: string; symbol: string }[] = [
    { direction: 'left', label: 'Look left', symbol: '←' },
    { direction: 'forward', label: 'Walk forward', symbol: '↑' },
    { direction: 'back', label: 'Walk backward', symbol: '↓' },
    { direction: 'right', label: 'Look right', symbol: '→' },
    { direction: 'strafeLeft', label: 'Step left', symbol: '⇤' },
    { direction: 'strafeRight', label: 'Step right', symbol: '⇥' }
  ];
  frameId: number = 0;
  lastTime: number = 0;

  constructor(public exhibition: ExhibitionService) { }

  ngOnInit() {
    this.buildHallway();

    this.lastTime = performance.now();
    this.frameId = requestAnimationFrame((time) => this.tick(time));
  }
  
  // make the hallway long enough for every painting in the exhibition
  buildHallway() {
    const count = this.exhibition.artworks.length;
    const needed = this.START + count * this.GAP + 500;
    const segmentCount = Math.ceil(needed / this.SEGMENT);
    this.segments = [];
    for (let k = -1; k < segmentCount; k++) {
      this.segments.push(-(k + 0.5) * this.SEGMENT);
    }
    this.hallLength = segmentCount * this.SEGMENT;
  }

  // "Try sample exhibition" button on the empty gallery
  trySample() {
    this.exhibition.loadSample();
    this.buildHallway();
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

    const active = new Set([...this.heldKeys.values(), ...this.heldPointers.values()]);
    const forward = Number(active.has('forward')) - Number(active.has('back'));
    const sideways = Number(active.has('strafeRight')) - Number(active.has('strafeLeft'));
    const turn = Number(active.has('right')) - Number(active.has('left'));
    const speed = 0.55 * dt / Math.max(1, Math.hypot(forward, sideways));

    this.moveInView(forward * speed, sideways * speed);
    this.targetYaw += turn * 0.09 * dt;

    // glide toward the target instead of jumping
    const smooth = this.reducedMotion.matches ? 1 : Math.min(1, dt * 0.008);
    this.camX += (this.targetX - this.camX) * smooth;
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
      this.returnX = this.targetX;
      this.returnZ = this.targetZ;
      this.returnYaw = this.targetYaw;
      this.returnFocus = document.activeElement as HTMLElement | null;
      this.clearMovement();
      this.focusDialog.nativeElement.showModal();
    }

    this.focusedIndex = index;
    this.targetX = 0;
    this.targetZ = this.paintingDepth(index);
    this.turnTo(this.isLeft(index) ? -90 : 90);
  }

  closeArtwork() {
    this.stopVoiceGuide();
    this.focusedIndex = null;
    this.targetX = this.returnX;
    this.targetZ = this.returnZ;
    this.turnTo(this.returnYaw);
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
        const text = [art.title, art.artist, art.date, art.altText, art.curatorNote || '']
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
      case 'forward': this.moveInView(36, 0); break;
      case 'back': this.moveInView(-36, 0); break;
      case 'strafeLeft': this.moveInView(0, -36); break;
      case 'strafeRight': this.moveInView(0, 36); break;
      case 'left': this.targetYaw -= 8; break;
      case 'right': this.targetYaw += 8; break;
    }
  }

  private moveInView(forward: number, sideways: number) {
    const radians = this.yaw * Math.PI / 180;
    const sin = Math.sin(radians);
    const cos = Math.cos(radians);
    const maxX = this.HALF_WIDTH - 100;
    const maxZ = Math.max(0, this.hallLength - 700);

    const x = this.targetX + forward * sin + sideways * cos;
    const z = this.targetZ + forward * cos - sideways * sin;
    this.targetX = Math.max(-maxX, Math.min(maxX, x));
    this.targetZ = Math.max(0, Math.min(maxZ, z));
  }

  onWheel(event: WheelEvent) {
    if (this.focusedIndex !== null || event.ctrlKey || event.metaKey || !event.deltaY) {
      return;
    }

    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
    const distance = Math.max(-180, Math.min(180, event.deltaY * unit));
    this.moveInView(distance, 0);
    event.preventDefault();
  }

  @HostListener('window:blur')
  clearMovement() {
    this.heldPointers.clear();
    this.heldKeys.clear();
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
    const movement = KEY_MOVEMENT[key];
    if (movement) {
      this.heldKeys.set(key, movement);
      event.preventDefault();
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent) {
    this.heldKeys.delete(event.key.toLowerCase());
  }

  // the whole hallway moves and turns around the visitor
  worldTransform(): string {
    return 'translateZ(' + this.PERSPECTIVE + 'px) rotateY(' + this.yaw + 'deg) translate3d(' + -this.camX + 'px,0,' + this.camZ + 'px)';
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

  private turnTo(heading: number) {
    // Select the equivalent angle closest to the current camera heading.
    this.targetYaw = heading + 360 * Math.round((this.yaw - heading) / 360);
  }

  // Cull paintings behind the current view, including when facing the entrance.
  paintingVisibility(i: number): string {
    const x = (this.HALF_WIDTH - 3) * (this.isLeft(i) ? -1 : 1) - this.camX;
    const z = this.camZ - this.paintingDepth(i);
    const rad = this.yaw * Math.PI / 180;
    const viewDepth = x * Math.sin(rad) - z * Math.cos(rad);
    return viewDepth > 60 ? 'visible' : 'hidden';
  }
}
