import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { RickMortyService } from '../../services/rick-morty.service';
import { FavoritesService } from '../../services/favorites.service';
import { ToastService } from '../../services/toast.service';
import { SeoService } from '../../services/seo.service';
import { Character } from '../../models/character.model';
import { Episode } from '../../models/episode.model';
import { Subject, forkJoin, takeUntil } from 'rxjs';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';

@Component({
  selector: 'app-character-detail',
  imports: [CommonModule],
  templateUrl: './character-detail.html',
  styleUrl: './character-detail.css',
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('500ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('listAnimation', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateX(-20px)' }),
          stagger(80, [
            animate('300ms ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
          ])
        ], { optional: true })
      ])
    ])
  ]
})
export class CharacterDetail implements OnInit, OnDestroy {
  character: Character | null = null;
  episodes: Episode[] = [];
  loading: boolean = false;
  error: string = '';
  private destroy$ = new Subject<void>();

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private rickMortyService = inject(RickMortyService);
  public favoritesService = inject(FavoritesService);
  private toastService = inject(ToastService);
  private seoService = inject(SeoService);

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const id = +params['id'];
        if (id) {
          this.loadCharacter(id);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCharacter(id: number): void {
    this.loading = true;
    this.error = '';

    this.rickMortyService.getCharacterById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (character) => {
          this.character = character;
          
          // Set SEO metadata
          this.seoService.setCharacterMeta(
            character.name,
            character.image,
            `${character.name} - ${character.status} ${character.species} from ${character.origin.name}`
          );
          
          this.loadEpisodes(character.episode);
        },
        error: (err) => {
          this.error = 'Character not found. Redirecting...';
          this.toastService.error('Character not found');
          console.error(err);
          setTimeout(() => this.router.navigate(['/characters']), 2000);
          this.loading = false;
        }
      });
  }

  loadEpisodes(episodeUrls: string[]): void {
    if (episodeUrls.length === 0) {
      this.loading = false;
      return;
    }

    // Load first 10 episodes
    const episodeObservables = episodeUrls
      .slice(0, 10)
      .map(url => this.rickMortyService.getEpisodeByUrl(url));

    forkJoin(episodeObservables)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (episodes) => {
          this.episodes = episodes;
          this.loading = false;
        },
        error: (err) => {
          console.error('Error loading episodes:', err);
          this.loading = false;
        }
      });
  }

  toggleFavorite(): void {
    if (!this.character) return;
    
    const wasFavorite = this.favoritesService.isFavorite(this.character.id);
    this.favoritesService.toggleFavorite(this.character);
    
    if (wasFavorite) {
      this.toastService.info(`${this.character.name} removed from favorites`);
    } else {
      this.toastService.success(`${this.character.name} added to favorites!`);
    }
  }

  isFavorite(): boolean {
    return this.character ? this.favoritesService.isFavorite(this.character.id) : false;
  }

  getStatusBadgeClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'alive':
        return 'bg-success';
      case 'dead':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  }

  getStatusIcon(status: string): string {
    switch (status.toLowerCase()) {
      case 'alive':
        return 'bi-heart-pulse';
      case 'dead':
        return 'bi-x-circle';
      default:
        return 'bi-question-circle';
    }
  }

  goBack(): void {
    this.router.navigate(['/characters']);
  }

  shareCharacter(): void {
    if (navigator.share && this.character) {
      navigator.share({
        title: this.character.name,
        text: `Check out ${this.character.name} from Rick and Morty!`,
        url: window.location.href
      }).catch(() => {
        // Fallback: copy to clipboard
        this.copyToClipboard();
      });
    } else {
      this.copyToClipboard();
    }
  }

  private copyToClipboard(): void {
    navigator.clipboard.writeText(window.location.href).then(() => {
      this.toastService.success('Link copied to clipboard!');
    });
  }
}
