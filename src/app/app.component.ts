import { Component, ElementRef, OnDestroy, OnInit, ViewChild, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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

interface MemoryCard {
  emoji: string;
  title: string;
  caption: string;
  tag: string;
}

interface ThemeOption {
  name: string;
  primary: string;
  primaryDark: string;
  accent: string;
  gradient: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {
  @ViewChild('confettiCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  // Personalization State
  recipientName = signal('Bestie');
  age = signal(23);
  senderName = signal('Your Favorite Person');
  wishMessage = signal(
    'Wishing you a year packed with bold adventures, late-night laughs, good health, and every milestone you have been working toward. Keep shining!'
  );
  showCustomize = signal(false);

  // Themes
  themes: ThemeOption[] = [
    {
      name: 'Berry Bliss',
      primary: '#ff4d79',
      primaryDark: '#e03561',
      accent: '#ffb703',
      gradient: 'linear-gradient(135deg, #fff0f5 0%, #ffe4e9 50%, #ffd6e0 100%)'
    },
    {
      name: 'Golden Sunset',
      primary: '#f97316',
      primaryDark: '#ea580c',
      accent: '#facc15',
      gradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 50%, #fde68a 100%)'
    },
    {
      name: 'Ocean Breeze',
      primary: '#0ea5e9',
      primaryDark: '#0284c7',
      accent: '#38bdf8',
      gradient: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #bae6fd 100%)'
    },
    {
      name: 'Royal Violet',
      primary: '#8b5cf6',
      primaryDark: '#7c3aed',
      accent: '#f472b6',
      gradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 50%, #ddd6fe 100%)'
    }
  ];
  activeTheme = signal<ThemeOption>(this.themes[0]);

  // Interactive Cake Candles
  candles = signal<Candle[]>([
    { id: 1, lit: true },
    { id: 2, lit: true },
    { id: 3, lit: true },
    { id: 4, lit: true },
    { id: 5, lit: true }
  ]);
  allCandlesOut = computed(() => this.candles().every(c => !c.lit));

  // Floating Balloons
  balloons = signal<Balloon[]>([]);

  // Memory Cards
  memories: MemoryCard[] = [
    {
      emoji: '🚀',
      title: 'Unstoppable Energy',
      caption: 'Here is to conquering big goals and turning ambitious ideas into reality.',
      tag: 'Chapter Next'
    },
    {
      emoji: '🍜',
      title: 'Good Food & Late Nights',
      caption: 'May your favorite food spots always have an open table and zero wait time.',
      tag: 'Core Memories'
    },
    {
      emoji: '🎮',
      title: 'Endless Wins',
      caption: 'Wishing you top-tier luck, clutch moments, and stress-free weekends.',
      tag: 'Good Vibes'
    }
  ];

  // Confetti Engine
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

  applyTheme(theme: ThemeOption): void {
    this.activeTheme.set(theme);
    const root = document.documentElement;
    root.style.setProperty('--primary', theme.primary);
    root.style.setProperty('--primary-dark', theme.primaryDark);
    root.style.setProperty('--accent', theme.accent);
    root.style.setProperty('--bg-gradient', theme.gradient);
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