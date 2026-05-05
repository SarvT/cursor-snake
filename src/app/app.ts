import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  ViewChild
} from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements AfterViewInit {

  @ViewChild('canvas', { static: true })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  @ViewChild('container', { static: true })
  containerRef!: ElementRef<HTMLDivElement>;

  @ViewChild('hint', { static: true })
  hintRef!: ElementRef<HTMLDivElement>;

  private ctx!: CanvasRenderingContext2D;

  private readonly SEGMENTS = 28;
  private readonly HEAD_R = 9;

  private readonly LERP = 0.28;
  private readonly FOLLOW_LERP = 0.45;

  private trail: { x: number; y: number }[] = [];

  private mouse = {
    x: -999,
    y: -999
  };

  private inside = false;
  private idle = false;
  private idleTimer: any;

  ngAfterViewInit(): void {

    const canvas = this.canvasRef.nativeElement;

    this.ctx = canvas.getContext('2d')!;

    this.resizeCanvas();

    for (let i = 0; i < this.SEGMENTS; i++) {
      this.trail.push({
        x: -999,
        y: -999
      });
    }

    this.animate();
  }

  @HostListener('window:resize')
  resizeCanvas(): void {

    const canvas = this.canvasRef.nativeElement;
    const container = this.containerRef.nativeElement;

    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
  }

  onMouseMove(event: MouseEvent): void {

    const rect =
      this.containerRef.nativeElement.getBoundingClientRect();

    this.mouse.x = event.clientX - rect.left;
    this.mouse.y = event.clientY - rect.top;

    this.inside = true;
    this.idle = false;

    this.hintRef.nativeElement.style.opacity = '0';

    clearTimeout(this.idleTimer);

    this.idleTimer = setTimeout(() => {
      this.idle = true;
    }, 1200);
  }

  onMouseLeave(): void {

    this.inside = false;

    this.hintRef.nativeElement.style.opacity = '1';
  }

  private lerp(
    a: number,
    b: number,
    t: number
  ): number {

    return a + (b - a) * t;
  }

  private animate(): void {

    requestAnimationFrame(() => this.animate());

    const canvas = this.canvasRef.nativeElement;

    this.ctx.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    if (!this.inside && !this.idle) {
      return;
    }

    this.trail[0].x = this.lerp(
      this.trail[0].x,
      this.mouse.x,
      this.LERP
    );

    this.trail[0].y = this.lerp(
      this.trail[0].y,
      this.mouse.y,
      this.LERP
    );

    for (let i = 1; i < this.SEGMENTS; i++) {

      this.trail[i].x = this.lerp(
        this.trail[i].x,
        this.trail[i - 1].x,
        this.FOLLOW_LERP
      );

      this.trail[i].y = this.lerp(
        this.trail[i].y,
        this.trail[i - 1].y,
        this.FOLLOW_LERP
      );
    }

    for (let i = this.SEGMENTS - 1; i >= 0; i--) {

      const t = i / (this.SEGMENTS - 1);

      const r =
        this.HEAD_R * (1 - t * 0.82);

      if (r <= 0.1) continue;

      const alpha = 1 - t * 0.88;

      const hue =
        260 + (200 - 260) * t;

      const sat =
        70 - t * 20;

      this.ctx.beginPath();

      this.ctx.arc(
        this.trail[i].x,
        this.trail[i].y,
        r,
        0,
        Math.PI * 2
      );

      this.ctx.fillStyle =
        `hsla(${hue}, ${sat}%, 60%, ${alpha})`;

      this.ctx.fill();
    }

    const hx = this.trail[0].x;
    const hy = this.trail[0].y;

    this.ctx.beginPath();

    this.ctx.arc(
      hx,
      hy,
      this.HEAD_R,
      0,
      Math.PI * 2
    );

    this.ctx.fillStyle =
      'hsla(260, 75%, 72%, 0.95)';

    this.ctx.fill();

    // eyes

    this.ctx.beginPath();

    this.ctx.arc(
      hx - 3,
      hy - 3,
      2,
      0,
      Math.PI * 2
    );

    this.ctx.fillStyle = '#fff';

    this.ctx.fill();

    this.ctx.beginPath();

    this.ctx.arc(
      hx + 3,
      hy - 3,
      2,
      0,
      Math.PI * 2
    );

    this.ctx.fillStyle = '#fff';

    this.ctx.fill();
  }
}