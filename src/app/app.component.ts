import { Component, ElementRef, OnDestroy, OnInit, ViewChild, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Candle {
  id: number;
  lit: boolean;
}

interface Balloon {
  id: number;
  left: number;
  color: string;
  speed: number;
  popped: boolean;
}

interface PhotoCard {
  image: string;
  title: string;
  caption: string;
  tag: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {
  @ViewChild('confettiCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  // Tetapan Ucapan
  recipientName = signal('Jasmin');
  senderName = signal('Paksu yang hensem');
  wishMessage = signal(
    'Semoga tahun ini dipenuhi dengan kenangan indah, kesihatan yang baik, rezeki yang melimpah, dan segala impian yang diusahakan tercapai. Terus bersinar!'
  );

  // Lilin Kek Interaktif
  candles = signal<Candle[]>([
    { id: 1, lit: true },
    { id: 2, lit: true },
    { id: 3, lit: true },
    { id: 4, lit: true },
    { id: 5, lit: true }
  ]);
  allCandlesOut = computed(() => this.candles().every(c => !c.lit));

  // Belon Terapung
  balloons = signal<Balloon[]>([]);

  // Galeri Gambar Jasmin (Tukar nama fail & kapsyen mengikut gambar anda)
  photos: PhotoCard[] = [
    {
      image: 'images/jasmin-1.jpg',
      title: 'Senyuman Manis',
      caption: 'Semoga sentiasa ceria dan bahagia setiap hari.',
      tag: 'Kenangan Indah'
    },
    {
      image: 'images/jasmin-2.jpg',
      title: 'Terus Maju Jaya',
      caption: 'Semoga segala impian dan cita-cita tercapai dengan cemerlang.',
      tag: 'Doa Terbaik'
    },
    {
      image: 'images/jasmin-3.jpg',
      title: 'Sentiasa Bersinar',
      caption: 'Hari istimewa untuk insan yang sentiasa menceriakan suasana.',
      tag: 'Istimewa'
    }
  ];

  // Enjin Konfeti
  private particles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    size: number;
    rotation: number;
    vRot: number;
  }> = [];
  private animationFrameId: number | null = null;

  ngOnInit(): void {
    this.spawnBalloons();
    this.launchConfetti(90);
    this.animateConfetti();
  }

  ngOnDestroy(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  toggleCandle(id: number): void {
    this.candles.update(list =>
      list.map(c => (c.id === id ? { ...c, lit: !c.lit } : c))
    );
    if (this.allCandlesOut()) {
      this.launchConfetti(140);
    }
  }

  blowOutAllCandles(): void {
    this.candles.update(list => list.map(c => ({ ...c, lit: false })));
    this.launchConfetti(160);
  }

  relightCandles(): void {
    this.candles.update(list => list.map(c => ({ ...c, lit: true })));
  }

  spawnBalloons(): void {
    const colors = ['#ff4d79', '#ffb703', '#38bdf8', '#a855f7', '#10b981'];
    const generated: Balloon[] = Array.from({ length: 8 }, (_, i) => ({
      id: i + 1,
      left: 8 + i * 11,
      color: colors[i % colors.length],
      speed: 9 + (i % 4) * 2,
      popped: false
    }));
    this.balloons.set(generated);
  }

  popBalloon(id: number): void {
    this.balloons.update(list =>
      list.map(b => (b.id === id ? { ...b, popped: true } : b))
    );
    this.launchConfetti(25);
  }

  launchConfetti(count = 100): void {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#ff4d79', '#ffb703', '#38bdf8', '#8b5cf6', '#10b981', '#fb7185'];

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 4,
        vy: 2.5 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 6 + Math.random() * 6,
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 8
      });
    }
  }

  private animateConfetti(): void {
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      this.particles = this.particles.filter(p => p.y < canvas.height + 30);
      for (const p of this.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }

      this.animationFrameId = requestAnimationFrame(render);
    };

    render();
  }
}